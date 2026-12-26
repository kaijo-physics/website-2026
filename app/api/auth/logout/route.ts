import { NextResponse } from "next/server";
import { clearEditorSession } from "@/lib/editor/auth";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    const allowedOrigin = process.env.EDITOR_PUBLIC_URL ?? new URL(request.url).origin;
    if (origin !== allowedOrigin) {
      return new Response("Forbidden", { status: 403 });
    }
  }

  await clearEditorSession();
  return NextResponse.redirect(new URL("/editor", request.url));
}
