import { NextRequest, NextResponse } from "next/server";
import { createEditorSession } from "@/lib/editor/auth";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const savedState = request.cookies.get("club_editor_oauth_state")?.value;

  if (!code || !state || state !== savedState) {
    return NextResponse.redirect(new URL("/editor?error=oauth", request.url));
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/editor?error=config", request.url));
  }

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
  });
  const tokenData = (await tokenResponse.json()) as { access_token?: string; error?: string };
  if (!tokenData.access_token) {
    return NextResponse.redirect(new URL("/editor?error=token", request.url));
  }

  const userResponse = await fetch("https://api.github.com/user", {
    headers: {
      authorization: `Bearer ${tokenData.access_token}`,
      accept: "application/vnd.github+json",
      "user-agent": "ClubOfficialSiteEditor",
    },
  });
  const user = (await userResponse.json()) as { login?: string };
  if (!user.login) {
    return NextResponse.redirect(new URL("/editor?error=user", request.url));
  }

  const organization = process.env.GITHUB_ORGANIZATION?.trim();
  if (!organization) {
    return NextResponse.redirect(new URL("/editor?error=config", request.url));
  }

  const membershipResponse = await fetch(
    `https://api.github.com/orgs/${encodeURIComponent(organization)}/members/${encodeURIComponent(user.login)}`,
    {
      headers: {
        authorization: `Bearer ${tokenData.access_token}`,
        accept: "application/vnd.github+json",
        "user-agent": "ClubOfficialSiteEditor",
      },
    },
  );
  if (membershipResponse.status !== 204) {
    return NextResponse.redirect(new URL("/editor?error=forbidden", request.url));
  }

  try {
    await createEditorSession({ login: user.login, accessToken: tokenData.access_token });
  } catch {
    return NextResponse.redirect(new URL("/editor?error=config", request.url));
  }
  const response = NextResponse.redirect(new URL("/editor", request.url));
  response.cookies.delete("club_editor_oauth_state");
  return response;
}
