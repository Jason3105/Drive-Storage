import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getR2Object } from "@/lib/r2";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const file = await db.query.files.findFirst({
    where: and(eq(files.id, id), eq(files.userId, session.userId)),
  });

  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  try {
    const r2Object = await getR2Object(file.r2Key);
    
    if (!r2Object.Body) {
      return NextResponse.json({ error: "File body not found" }, { status: 404 });
    }

    const stream = r2Object.Body.transformToWebStream();

    return new NextResponse(stream, {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Length": file.size.toString(),
        "Content-Disposition": "inline",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Error fetching file from R2:", error);
    return NextResponse.json({ error: "Failed to fetch file" }, { status: 500 });
  }
}
