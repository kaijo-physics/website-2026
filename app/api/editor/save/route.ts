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

  const origin = request.headers.get("origin");
  if (origin) {
    const allowedOrigin = process.env.EDITOR_PUBLIC_URL ?? request.nextUrl.origin;
    if (origin !== allowedOrigin) {
      return NextResponse.json({ error: "invalid_origin" }, { status: 403 });
    }
  }

  const slug = body.slug?.trim();
  if (!slug || !isSafePathPart(slug) || !/^[a-z0-9][a-z0-9_-]*$/.test(slug)) {
    return NextResponse.json({ error: "invalid_slug" }, { status: 400 });
  }
  if (!body.title?.trim() || body.title.length > 200) {
    return NextResponse.json({ error: "invalid_title" }, { status: 400 });
  }
  if ((body.description?.length ?? 0) > 500) {
    return NextResponse.json({ error: "invalid_description" }, { status: 400 });
  }
  if (body.date && !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
    return NextResponse.json({ error: "invalid_date" }, { status: 400 });
  }
  if ((body.content?.length ?? 0) > 500_000) {
    return NextResponse.json({ error: "content_too_long" }, { status: 413 });
  }
  if ((body.images?.length ?? 0) > 20) {
    return NextResponse.json({ error: "too_many_images" }, { status: 413 });
  }

  const fileName = body.fileName;
  if (!fileName || !/^[^/\\]+\.md$/.test(fileName) || fileName.includes("\0")) {
    return NextResponse.json({ error: "invalid_file_name" }, { status: 400 });
  }
  if ((body.thumbnail?.length ?? 0) > 500 || /[\r\n\0]/.test(body.thumbnail ?? "")) {
    return NextResponse.json({ error: "invalid_thumbnail" }, { status: 400 });
  }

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
      if (!/^images\/[^/\\]+$/.test(normalized)) {
        return NextResponse.json({ error: "invalid_image_path" }, { status: 400 });
      }
      if (!/\.(png|jpe?g|webp|gif|avif)$/i.test(normalized)) {
        return NextResponse.json({ error: "invalid_image_type" }, { status: 400 });
      }
      if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(image.base64)) {
        return NextResponse.json({ error: "invalid_image_data" }, { status: 400 });
      }
      const path = `images/${slug}/${normalized}`;
      await putFile(
        path,
        image.base64.replace(/^[A-Za-z0-9+\/=]+$/, ""),
        `画像「${normalized}」をエディターでアップロード`,
      );
    }

    await githubFetch(accessToken, `/repos/${REPOSITORY}/git/refs/heads/main`, {
      method: "PATCH",
      body: JSON.stringify({ sha: mainRef.object.sha, force: true }),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "保存に失敗しました。GitHubへの権限または設定を確認してください。" }, { status: 500 });
  }
}
