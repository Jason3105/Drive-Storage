import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getR2Object } from "@/lib/r2";
import { db } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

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

  const object = await getR2Object(file.r2Key);
  if (!object.Body) {
    return NextResponse.json({ error: "File content not found" }, { status: 404 });
  }

  const headers = new Headers();
  headers.set("Content-Type", file.mimeType);
  headers.set("Content-Disposition", `attachment; filename="${encodeURIComponent(file.name)}"`);
  headers.set("Content-Length", file.size.toString());

  // @ts-expect-error - Body is a ReadableStream from AWS SDK
  return new NextResponse(object.Body, { headers });
}
