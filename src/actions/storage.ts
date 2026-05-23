"use server";

import { db } from "@/lib/db";
import { files, folders } from "@/lib/db/schema";
import { eq, and, sum } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";
import { getMimeTypeCategory } from "@/lib/utils";
import { r2Client } from "@/lib/r2";
import { ListObjectsV2Command } from "@aws-sdk/client-s3";

const BUCKET = process.env.R2_BUCKET_NAME!;

export async function getStorageStats() {
  const user = await requireAuth();

  // Get total storage from R2
  let r2TotalSize = 0;
  let continuationToken: string | undefined;

  try {
    do {
      const command = new ListObjectsV2Command({
        Bucket: BUCKET,
        Prefix: `users/${user.id}/files/`,
        ContinuationToken: continuationToken,
      });

      const response = await r2Client.send(command);
      
      if (response.Contents) {
        response.Contents.forEach((obj) => {
          if (obj.Size) r2TotalSize += obj.Size;
        });
      }

      continuationToken = response.NextContinuationToken;
    } while (continuationToken);
  } catch (error) {
    console.error("Error fetching R2 storage:", error);
  }

  // File count by type
  const allFiles = await db.query.files.findMany({
    where: and(eq(files.userId, user.id), eq(files.isTrashed, false)),
  });

  const filesByType: Record<string, { count: number; size: number }> = {};
  allFiles.forEach((file) => {
    const category = getMimeTypeCategory(file.mimeType);
    if (!filesByType[category]) {
      filesByType[category] = { count: 0, size: 0 };
    }
    filesByType[category].count += 1;
    filesByType[category].size += file.size;
  });

  // Folder count
  const allFolders = await db.query.folders.findMany({
    where: and(eq(folders.userId, user.id), eq(folders.isTrashed, false)),
  });

  // Recent files
  const recentFiles = await db.query.files.findMany({
    where: and(eq(files.userId, user.id), eq(files.isTrashed, false)),
    orderBy: (files, { desc }) => [desc(files.createdAt)],
    limit: 10,
  });

  const freeStorage = 10 * 1024 * 1024 * 1024; // 10GB
  const totalUsed = r2TotalSize;
  const extraUsed = Math.max(0, totalUsed - freeStorage);

  // Calculate operations (uploads + downloads + previews)
  const totalOperations = allFiles.length; // Each file is an upload
  const estimatedDownloads = allFiles.reduce((sum, f) => sum + (f.isStarred ? 2 : 1), 0); // Rough estimate
  const totalOps = totalOperations + estimatedDownloads;

  return {
    totalUsed,
    freeStorage,
    extraUsed,
    fileCount: allFiles.length,
    folderCount: allFolders.length,
    filesByType,
    recentFiles,
    operations: {
      uploads: allFiles.length,
      estimated: totalOps,
    },
  };
}
