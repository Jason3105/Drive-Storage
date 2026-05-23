import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { shares, files } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getR2Object } from "@/lib/r2";
import { incrementDownloadCount } from "@/actions/shares";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  
  const share = await db.query.shares.findFirst({
    where: eq(shares.token, token),
    with: { file: true },
  });

  if (!share || !share.file) {
    return NextResponse.json({ error: "Share not found" }, { status: 404 });
  }

  // Check if expired
  if (share.expiresAt && new Date(share.expiresAt) < new Date()) {
    return NextResponse.json({ error: "Share expired" }, { status: 410 });
  }

  // Check download limit
  if (share.maxDownloads && share.downloadCount >= share.maxDownloads) {
    return NextResponse.json({ error: "Download limit reached" }, { status: 403 });
  }

  try {
    const r2Object = await getR2Object(share.file.r2Key);
    
    if (!r2Object.Body) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    // Increment download count
    await incrementDownloadCount(share.id);

    const stream = r2Object.Body.transformToWebStream();

    return new NextResponse(stream, {
      headers: {
        "Content-Type": share.file.mimeType,
        "Content-Length": share.file.size.toString(),
        "Content-Disposition": `attachment; filename="${encodeURIComponent(share.file.name)}"`,
      },
    });
  } catch (error) {
    console.error("Error downloading file:", error);
    return NextResponse.json({ error: "Failed to download file" }, { status: 500 });
  }
}
