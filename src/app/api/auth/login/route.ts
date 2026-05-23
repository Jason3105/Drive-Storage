import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { sessionOptions, type SessionData } from "@/lib/session";
import { verifyIdToken } from "@/lib/firebase-admin";
import { db } from "@/lib/db";
import { allowedEmails, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    const { idToken } = await request.json();
    if (!idToken) {
      return NextResponse.json({ error: "No token provided" }, { status: 400 });
    }

    // Verify Firebase token
    const decoded = await verifyIdToken(idToken);
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const { uid, email, name, picture } = decoded;
    if (!email) {
      return NextResponse.json({ error: "No email in token" }, { status: 401 });
    }

    // Check allowlist
    const allowed = await db.query.allowedEmails.findFirst({
      where: eq(allowedEmails.email, email.toLowerCase()),
    });

    if (!allowed) {
      return NextResponse.json(
        { error: "Access denied. Your email is not authorized." },
        { status: 403 }
      );
    }

    // Upsert user
    const existingUser = await db.query.users.findFirst({
      where: eq(users.firebaseUid, uid),
    });

    let userId: string;
    if (existingUser) {
      await db
        .update(users)
        .set({ name: name ?? existingUser.name, photoUrl: picture ?? existingUser.photoUrl, updatedAt: new Date() })
        .where(eq(users.id, existingUser.id));
      userId = existingUser.id;
    } else {
      const [newUser] = await db
        .insert(users)
        .values({
          firebaseUid: uid,
          email: email.toLowerCase(),
          name: name ?? null,
          photoUrl: picture ?? null,
        })
        .returning({ id: users.id });
      userId = newUser.id;
    }

    // Create session
    const response = NextResponse.json({ success: true });
    const session = await getIronSession<SessionData>(
      request,
      response,
      sessionOptions
    );
    session.userId = userId;
    session.firebaseUid = uid;
    session.email = email.toLowerCase();
    session.name = name ?? "";
    session.photoUrl = picture ?? "";
    session.isLoggedIn = true;
    await session.save();

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
