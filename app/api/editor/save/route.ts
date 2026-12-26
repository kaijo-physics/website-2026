import { NextRequest, NextResponse } from "next/server";
import { getEditorSession } from "@/lib/editor/auth";
import { isSafePathPart } from "@/lib/articles/files";

const REPOSITORY = process.env.GITHUB_REPOSITORY ?? "kaijo-physics/ClubOfficialSite-2026";

async function githubFetch(accessToken: string, path: string, init?: RequestInit) {
  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${accessToken}`,
      accept: "application/vnd.github+json",
      "user-agent": "ClubOfficialSiteEditor",
      "content-type": "application/json",
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub API ${response.status}: ${body}`);
  }
  return response.json();
}

function yamlString(value: string) {
  return JSON.stringify(value);
}

export async function POST(request: NextRequest) {
  const session = await getEditorSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const accessToken = session.accessToken;

  const body = (await request.json()) as {
    slug?: string;
    fileName?: string;
    title?: string;
    description?: string;
    date?: string;
    thumbnail?: string;
    content?: string;
    images?: Array<{ path: string; base64: string }>;
  };

  const slug = body.slug?.trim();
  if (!slug || !isSafePathPart(slug)) {
    return NextResponse.json({ error: "invalid_slug" }, { status: 400 });
  }
  if (!body.title?.trim()) {
    return NextResponse.json({ error: "title_required" }, { status: 400 });
  }

  const fileName = body.fileName?.endsWith(".md") ? body.fileName : "index.md";
  const dateLine = body.date ? `date: ${yamlString(body.date)}\n` : "";
  const descriptionLine = body.description
    ? `description: ${yamlString(body.description)}\n`
    : "";
  const thumbnailLine = body.thumbnail
    ? `thumbnail: ${yamlString(body.thumbnail)}\n`
    : "";
  const markdown = `---\ntitle: ${yamlString(body.title.trim())}\n${descriptionLine}${dateLine}draft: true\n${thumbnailLine}---\n\n${body.content?.trim() ?? ""}\n`;

  try {
    const mainRef = (await githubFetch(accessToken, `/repos/${REPOSITORY}/git/ref/heads/main`)) as { object: { sha: string } };
    const branchName = `add-gui-${slug}-${Date.now()}`;
    await githubFetch(accessToken, `/repos/${REPOSITORY}/git/refs`, {
      method: "POST",
      body: JSON.stringify({ ref: `refs/heads/${branchName}`, sha: mainRef.object.sha }),
    });

    async function putFile(path: string, content: string, message: string) {
      let sha: string | undefined;
      try {
        const existing = (await githubFetch(accessToken, `/repos/${REPOSITORY}/contents/${path}?ref=${branchName}`)) as { sha?: string };
        sha = existing.sha;
      } catch {
        sha = undefined;
      }
      await githubFetch(accessToken, `/repos/${REPOSITORY}/contents/${path}`, {
        method: "PUT",
        body: JSON.stringify({
          message,
          content,
          branch: branchName,
          ...(sha ? { sha } : {}),
        }),
      });
    }

    await putFile(
      `content/articles/${slug}/${fileName}`,
      Buffer.from(markdown, "utf8").toString("base64"),
      `記事「${body.title.trim()}」をエディターで更新`,
    );

    for (const image of body.images ?? []) {
      if (!image.path || !image.base64) continue;
      const normalized = image.path.replace(/^\.\//, "").replace(/^\/+/, "");
      if (!normalized.startsWith("images/") && normalized !== "thumbnail.webp") continue;
      await putFile(
        `content/articles/${slug}/${normalized}`,
        image.base64,
        `記事「${body.title.trim()}」に画像を追加`,
      );
    }

    const pr = (await githubFetch(accessToken, `/repos/${REPOSITORY}/pulls`, {
      method: "POST",
      body: JSON.stringify({
        title: `記事「${body.title.trim()}」を編集`,
        head: branchName,
        base: "main",
        draft: true,
        body: "記事編集GUIから作成した変更です。表示と画像を確認してください。",
      }),
    })) as { html_url?: string; number?: number };

    return NextResponse.json({ ok: true, branch: branchName, prUrl: pr.html_url, prNumber: pr.number });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "保存に失敗しました" }, { status: 500 });
  }
}
