import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getEditorSession } from "@/lib/editor/auth";
import { getArticleSlugs } from "@/lib/articles/files";
import { readArticle } from "@/lib/articles/read-article";

export async function GET(request: Request) {
  const session = await getEditorSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const slug = url.searchParams.get("slug");
  if (slug) {
    const article = await readArticle(slug);
    if (!article) return NextResponse.json({ error: "not_found" }, { status: 404 });

    const folder = path.resolve("content/articles", slug);
    const imagePaths = new Set<string>();
    try {
      for (const entry of await fs.readdir(folder, { withFileTypes: true })) {
        if (entry.isFile() && /\.(png|jpe?g|webp|gif|avif)$/i.test(entry.name)) {
          imagePaths.add(`./${entry.name}`);
        }
        if (entry.isDirectory() && entry.name === "images") {
          for (const image of await fs.readdir(path.join(folder, "images"), { withFileTypes: true })) {
            if (image.isFile() && /\.(png|jpe?g|webp|gif|avif)$/i.test(image.name)) {
              imagePaths.add(`./images/${image.name}`);
            }
          }
        }
      }
    } catch {
      // 画像一覧の取得失敗でも本文編集は継続する。
    }

    return NextResponse.json({ ...article, imagePaths: [...imagePaths].sort() });
  }

  const slugs = await getArticleSlugs({ allowMissing: true });
  const articles = [];
  for (const articleSlug of slugs) {
    const article = await readArticle(articleSlug);
    if (article) {
      articles.push({
        slug: articleSlug,
        title: article.title,
        draft: article.draft,
        date: article.date,
      });
    }
  }
  return NextResponse.json({ articles });
}
