"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { files, folders } from "@/lib/db/schema";
import { eq, and, isNull, inArray } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";
import { deleteFromR2 } from "@/lib/r2";

// ── Create file record after upload ─────────────────────────────────────────
export async function createFile(data: {
  name: string;
  size: number;
  mimeType: string;
  r2Key: string;
  folderId?: string | null;
}) {
  const user = await requireAuth();
  const [file] = await db
    .insert(files)
    .values({ ...data, userId: user.id, folderId: data.folderId ?? null })
    .returning();
  revalidatePath("/drive");
  return file;
}

// ── Rename file ──────────────────────────────────────────────────────────────
export async function renameFile(fileId: string, newName: string) {
  const user = await requireAuth();
  await db
    .update(files)
    .set({ name: newName, updatedAt: new Date() })
    .where(and(eq(files.id, fileId), eq(files.userId, user.id)));
  revalidatePath("/drive");
}

// ── Move file ────────────────────────────────────────────────────────────────
export async function moveFile(fileId: string, targetFolderId: string | null) {
  const user = await requireAuth();
  await db
    .update(files)
    .set({ folderId: targetFolderId, updatedAt: new Date() })
    .where(and(eq(files.id, fileId), eq(files.userId, user.id)));
  revalidatePath("/drive");
}

// ── Toggle star ──────────────────────────────────────────────────────────────
export async function toggleFileStar(fileId: string, starred: boolean) {
  const user = await requireAuth();
  await db
    .update(files)
    .set({ isStarred: starred, updatedAt: new Date() })
    .where(and(eq(files.id, fileId), eq(files.userId, user.id)));
  revalidatePath("/drive");
}

// ── Trash file ───────────────────────────────────────────────────────────────
export async function trashFile(fileId: string) {
  const user = await requireAuth();
  await db
    .update(files)
    .set({ isTrashed: true, trashedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(files.id, fileId), eq(files.userId, user.id)));
  revalidatePath("/drive");
}

// ── Restore file from trash ───────────────────────────────────────────────────
export async function restoreFile(fileId: string) {
  const user = await requireAuth();
  await db
    .update(files)
    .set({ isTrashed: false, trashedAt: null, updatedAt: new Date() })
    .where(and(eq(files.id, fileId), eq(files.userId, user.id)));
  revalidatePath("/drive");
}

// ── Permanently delete file ───────────────────────────────────────────────────
export async function deleteFile(fileId: string) {
  const user = await requireAuth();
  const file = await db.query.files.findFirst({
    where: and(eq(files.id, fileId), eq(files.userId, user.id)),
  });
  if (!file) throw new Error("File not found");
  await deleteFromR2(file.r2Key);
  await db
    .delete(files)
    .where(and(eq(files.id, fileId), eq(files.userId, user.id)));
  revalidatePath("/drive");
}

// ── Get files for folder/root ─────────────────────────────────────────────────
export async function getFiles(folderId?: string | null) {
  const user = await requireAuth();
  return db.query.files.findMany({
    where: and(
      eq(files.userId, user.id),
      eq(files.isTrashed, false),
      folderId ? eq(files.folderId, folderId) : isNull(files.folderId)
    ),
    orderBy: (files, { desc }) => [desc(files.createdAt)],
  });
}

// ── Get starred files ─────────────────────────────────────────────────────────
export async function getStarredFiles() {
  const user = await requireAuth();
  return db.query.files.findMany({
    where: and(
      eq(files.userId, user.id),
      eq(files.isStarred, true),
      eq(files.isTrashed, false)
    ),
    orderBy: (files, { desc }) => [desc(files.updatedAt)],
  });
}

// ── Get trashed files ─────────────────────────────────────────────────────────
export async function getTrashedFiles() {
  const user = await requireAuth();
  return db.query.files.findMany({
    where: and(eq(files.userId, user.id), eq(files.isTrashed, true)),
    orderBy: (files, { desc }) => [desc(files.trashedAt)],
  });
}

// ── Search files ──────────────────────────────────────────────────────────────
export async function searchFiles(query: string) {
  const user = await requireAuth();
  const { ilike } = await import("drizzle-orm");
  return db.query.files.findMany({
    where: and(
      eq(files.userId, user.id),
      eq(files.isTrashed, false),
      ilike(files.name, `%${query}%`)
    ),
    orderBy: (files, { desc }) => [desc(files.updatedAt)],
    limit: 50,
  });
}
