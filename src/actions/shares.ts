"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { shares, files, folders } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";
import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";

export async function createShare(data: {
  fileId?: string;
  folderId?: string;
  expiresIn?: string; // "1h" | "24h" | "7d" | "30d" | "never"
  password?: string;
  maxDownloads?: number;
}) {
  const user = await requireAuth();
  const token = nanoid(24);

  let expiresAt: Date | null = null;
  if (data.expiresIn && data.expiresIn !== "never") {
    const now = new Date();
    switch (data.expiresIn) {
      case "1h":   expiresAt = new Date(now.getTime() + 1000 * 60 * 60); break;
      case "24h":  expiresAt = new Date(now.getTime() + 1000 * 60 * 60 * 24); break;
      case "7d":   expiresAt = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7); break;
      case "30d":  expiresAt = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30); break;
    }
  }

  const passwordHash = data.password
    ? await bcrypt.hash(data.password, 10)
    : null;

  const [share] = await db
    .insert(shares)
    .values({
      token,
      fileId: data.fileId ?? null,
      folderId: data.folderId ?? null,
      userId: user.id,
      expiresAt,
      passwordHash,
      maxDownloads: data.maxDownloads ?? null,
    })
    .returning();

  revalidatePath("/drive");
  return share;
}

export async function deleteShare(shareId: string) {
  const user = await requireAuth();
  await db
    .delete(shares)
    .where(and(eq(shares.id, shareId), eq(shares.userId, user.id)));
  revalidatePath("/drive/shared");
}

export async function getMyShares() {
  const user = await requireAuth();
  return db.query.shares.findMany({
    where: eq(shares.userId, user.id),
    with: { file: true, folder: true },
    orderBy: (shares, { desc }) => [desc(shares.createdAt)],
  });
}

export async function getShareByToken(token: string) {
  return db.query.shares.findFirst({
    where: eq(shares.token, token),
    with: { file: true, folder: { with: { files: true } } },
  });
}

export async function verifySharePassword(token: string, password: string) {
  const share = await db.query.shares.findFirst({
    where: eq(shares.token, token),
  });
  if (!share) return false;
  if (!share.passwordHash) return true;
  return bcrypt.compare(password, share.passwordHash);
}

export async function incrementDownloadCount(shareId: string) {
  const share = await db.query.shares.findFirst({
    where: eq(shares.id, shareId),
  });
  if (!share) return;
  await db
    .update(shares)
    .set({ downloadCount: (share.downloadCount ?? 0) + 1 })
    .where(eq(shares.id, shareId));
}
