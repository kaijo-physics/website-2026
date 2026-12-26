import { NextResponse } from "next/server";
import { clearEditorSession } from "@/lib/editor/auth";

export async function POST(request: Request) {
  await clearEditorSession();
  return NextResponse.redirect(new URL("/editor", request.url));
}
