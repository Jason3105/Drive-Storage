"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { folders, files, type Folder } from "@/lib/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";

export async function createFolder(name: string, parentId?: string | null) {
  const user = await requireAuth();
  const [folder] = await db
    .insert(folders)
    .values({ name, parentId: parentId ?? null, userId: user.id })
    .returning();
  revalidatePath("/drive");
  return folder;
}

export async function renameFolder(folderId: string, newName: string) {
  const user = await requireAuth();
  await db
    .update(folders)
    .set({ name: newName, updatedAt: new Date() })
    .where(and(eq(folders.id, folderId), eq(folders.userId, user.id)));
  revalidatePath("/drive");
}

export async function moveFolder(folderId: string, targetParentId: string | null) {
  const user = await requireAuth();
  // Prevent moving a folder into itself
  if (folderId === targetParentId) throw new Error("Cannot move folder into itself");
  await db
    .update(folders)
    .set({ parentId: targetParentId, updatedAt: new Date() })
    .where(and(eq(folders.id, folderId), eq(folders.userId, user.id)));
  revalidatePath("/drive");
}

export async function toggleFolderStar(folderId: string, starred: boolean) {
  const user = await requireAuth();
  await db
    .update(folders)
    .set({ isStarred: starred, updatedAt: new Date() })
    .where(and(eq(folders.id, folderId), eq(folders.userId, user.id)));
  revalidatePath("/drive");
}

export async function trashFolder(folderId: string) {
  const user = await requireAuth();
  // Recursively trash all children
  await trashFolderRecursive(folderId, user.id);
  revalidatePath("/drive");
}

async function trashFolderRecursive(folderId: string, userId: string) {
  // Trash all files in this folder
  await db
    .update(files)
    .set({ isTrashed: true, trashedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(files.folderId, folderId), eq(files.userId, userId)));
  // Trash all sub-folders
  const subFolders = await db.query.folders.findMany({
    where: and(eq(folders.parentId, folderId), eq(folders.userId, userId)),
  });
  for (const sub of subFolders) {
    await trashFolderRecursive(sub.id, userId);
  }
  // Trash this folder
  await db
    .update(folders)
    .set({ isTrashed: true, trashedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(folders.id, folderId), eq(folders.userId, userId)));
}

export async function restoreFolder(folderId: string) {
  const user = await requireAuth();
  await db
    .update(folders)
    .set({ isTrashed: false, trashedAt: null, updatedAt: new Date() })
    .where(and(eq(folders.id, folderId), eq(folders.userId, user.id)));
  revalidatePath("/drive");
}

export async function deleteFolder(folderId: string) {
  const user = await requireAuth();
  await db
    .delete(folders)
    .where(and(eq(folders.id, folderId), eq(folders.userId, user.id)));
  revalidatePath("/drive");
}

export async function getFolders(parentId?: string | null) {
  const user = await requireAuth();
  return db.query.folders.findMany({
    where: and(
      eq(folders.userId, user.id),
      eq(folders.isTrashed, false),
      parentId ? eq(folders.parentId, parentId) : isNull(folders.parentId)
    ),
    orderBy: (folders, { asc }) => [asc(folders.name)],
  });
}

export async function getStarredFolders() {
  const user = await requireAuth();
  return db.query.folders.findMany({
    where: and(
      eq(folders.userId, user.id),
      eq(folders.isStarred, true),
      eq(folders.isTrashed, false)
    ),
    orderBy: (folders, { desc }) => [desc(folders.updatedAt)],
  });
}

export async function getTrashedFolders() {
  const user = await requireAuth();
  return db.query.folders.findMany({
    where: and(eq(folders.userId, user.id), eq(folders.isTrashed, true)),
    orderBy: (folders, { desc }) => [desc(folders.trashedAt)],
  });
}

export async function getFolderBreadcrumbs(folderId: string) {
  const user = await requireAuth();
  const crumbs: { id: string; name: string }[] = [];
  let currentId: string | null = folderId;

  while (currentId) {
    const currentFolder: Folder | undefined = await db.query.folders.findFirst({
      where: and(eq(folders.id, currentId), eq(folders.userId, user.id)),
    });
    if (!currentFolder) break;
    crumbs.unshift({ id: currentFolder.id, name: currentFolder.name });
    currentId = currentFolder.parentId;
  }

  return crumbs;
}

export async function getAllFolders() {
  const user = await requireAuth();
  return db.query.folders.findMany({
    where: and(eq(folders.userId, user.id), eq(folders.isTrashed, false)),
    orderBy: (folders, { asc }) => [asc(folders.name)],
  });
}
