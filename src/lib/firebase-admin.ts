import * as firebaseAdmin from "firebase-admin";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

function initAdmin() {
  if (getApps().length > 0) {
    return firebaseAdmin.app();
  }
  // Initialize with projectId only — Firebase Admin verifies JWTs using
  // its public JWKS endpoint, so a service account key is NOT required
  // for token verification alone.
  return initializeApp({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  });
}

const adminApp = initAdmin();
export const adminAuth = getAuth(adminApp);

/**
 * Verify a Firebase ID token.
 * Returns the decoded token payload, or null if invalid.
 */
export async function verifyIdToken(token: string) {
  try {
    // We use the REST API here instead of the admin SDK because the admin SDK
    // often fails to verify tokens if application default credentials are not
    // available in the environment, even if checkRevoked is false.
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }),
    });
    
    const data = await res.json();
    
    if (data.error || !data.users || data.users.length === 0) {
      console.error("Firebase token verification failed:", data.error || "No user found");
      return null;
    }
    
    const user = data.users[0];
    return {
      uid: user.localId,
      email: user.email,
      name: user.displayName,
      picture: user.photoUrl,
    };
  } catch (err) {
    console.error("Firebase token verification failed:", err);
    return null;
  }
}
