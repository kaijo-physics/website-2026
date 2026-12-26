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
    return NextResponse.json(article);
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
