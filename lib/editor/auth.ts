import "server-only";

import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { EncryptJWT, jwtDecrypt } from "jose";

const COOKIE_NAME = "club_editor_session";

function getSecret() {
  const secret = process.env.EDITOR_SESSION_SECRET;
  if (!secret) throw new Error("EDITOR_SESSION_SECRET が設定されていません");
  return createHash("sha256").update(secret).digest();
}

export type EditorSession = {
  login: string;
  accessToken: string;
};

export async function createEditorSession(session: EditorSession) {
  const token = await new EncryptJWT(session)
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .encrypt(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getEditorSession(): Promise<EditorSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtDecrypt(token, getSecret());
    if (typeof payload.login !== "string" || typeof payload.accessToken !== "string") {
      return null;
    }
    return { login: payload.login, accessToken: payload.accessToken };
  } catch {
    return null;
  }
}

export async function clearEditorSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
