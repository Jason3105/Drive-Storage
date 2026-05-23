import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { generatePresignedUploadUrl } from "@/lib/r2";
import { generateR2Key } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { fileName, mimeType, fileSize } = await request.json();

  if (!fileName || !mimeType) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (fileSize > 5 * 1024 * 1024 * 1024) {
    return NextResponse.json({ error: "File too large (max 5GB)" }, { status: 413 });
  }

  const r2Key = generateR2Key(session.userId, fileName);
  const uploadUrl = await generatePresignedUploadUrl(r2Key, mimeType);

  return NextResponse.json({ uploadUrl, r2Key });
}
