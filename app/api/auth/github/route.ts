import { NextRequest, NextResponse } from "next/server";

const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const callbackState = request.nextUrl.searchParams.get("state");
  if (code && callbackState) {
    const callbackUrl = new URL("/api/auth/github/callback", request.url);
    callbackUrl.searchParams.set("code", code);
    callbackUrl.searchParams.set("state", callbackState);
    return NextResponse.redirect(callbackUrl);
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) return NextResponse.json({ error: "GITHUB_CLIENT_ID が設定されていません" }, { status: 500 });

  const origin = process.env.EDITOR_PUBLIC_URL ?? request.nextUrl.origin;
  const oauthState = crypto.randomUUID();
  const redirectUrl = new URL(GITHUB_AUTHORIZE_URL);
  redirectUrl.searchParams.set("client_id", clientId);
  redirectUrl.searchParams.set("redirect_uri", `${origin}/api/auth/github/callback`);
  redirectUrl.searchParams.set("scope", "repo read:org");
  redirectUrl.searchParams.set("state", oauthState);

  const response = NextResponse.redirect(redirectUrl);
  response.cookies.set("club_editor_oauth_state", oauthState, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return response;
}
