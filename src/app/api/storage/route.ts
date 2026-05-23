import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { r2Client } from "@/lib/r2";
import { ListObjectsV2Command } from "@aws-sdk/client-s3";

const BUCKET = process.env.R2_BUCKET_NAME!;

export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let totalUsed = 0;
  let continuationToken: string | undefined;

  try {
    do {
      const command = new ListObjectsV2Command({
        Bucket: BUCKET,
        Prefix: `users/${session.userId}/files/`,
        ContinuationToken: continuationToken,
      });

      const response = await r2Client.send(command);
      
      if (response.Contents) {
        response.Contents.forEach((obj) => {
          if (obj.Size) totalUsed += obj.Size;
        });
      }

      continuationToken = response.NextContinuationToken;
    } while (continuationToken);
  } catch (error) {
    console.error("Error fetching R2 storage:", error);
  }

  const freeStorage = 10 * 1024 * 1024 * 1024; // 10GB

  return NextResponse.json({
    totalUsed,
    freeStorage,
  });
}
