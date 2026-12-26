"use client";

import { useEffect, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import Link from "@/components/ui/Link";
import CodeBlock from "@/app/articles/[slug]/_components/CodeBlock";
import { getMarkdownSettings } from "@/app/articles/[slug]/_components/markdown-settings";
import ArticleEditor from "./ArticleEditor";

import "katex/dist/katex.min.css";
import "highlight.js/styles/stackoverflow-dark.css";
import "@/app/articles/[slug]/_components/article-body.css";

type ArticleSummary = { slug: string; title: string; draft: boolean; date?: string };
type Article = ArticleSummary & {
  content: string;
  description?: string;
  thumbnail?: string;
  fileName: string;
  imagePaths?: string[];
};
type ImageUpload = { path: string; base64: string; mimeType: string };

export default function EditorApp({ login }: { login: string }) {
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [slug, setSlug] = useState("");
  const [fileName, setFileName] = useState("index.md");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [content, setContent] = useState("");
  const [images, setImages] = useState<ImageUpload[]>([]);
  const [imagePaths, setImagePaths] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/editor/articles")
      .then((response) => response.json())
      .then((data: { articles?: ArticleSummary[] }) => setArticles(data.articles ?? []));
  }, []);

  async function loadArticle(nextSlug: string) {
    setSlug(nextSlug);
    setMessage("");
    if (!nextSlug) return;
    const response = await fetch(`/api/editor/articles?slug=${encodeURIComponent(nextSlug)}`);
    if (!response.ok) return;
    const article = (await response.json()) as Article;
    setFileName(article.fileName);
    setTitle(article.title);
    setDescription(article.description ?? "");
    setDate(article.date ?? "");
    setThumbnail(article.thumbnail ?? "");
    setContent(article.content);
    setImagePaths(article.imagePaths ?? []);
  }

  function newArticle() {
    setSlug("");
    setFileName("index.md");
    setTitle("");
    setDescription("");
    setDate(new Date().toISOString().slice(0, 10));
    setThumbnail("");
    setContent("");
    setImages([]);
    setImagePaths([]);
    setMessage("");
  }

  async function onImageChange(files: FileList | null) {
    if (!files) return;
    const uploads: ImageUpload[] = [];
    for (const file of Array.from(files)) {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      uploads.push({ path: `images/${file.name}`, base64, mimeType: file.type });
    }
    setImages((current) => {
      const next = new Map(current.map((image) => [image.path, image]));
      for (const upload of uploads) next.set(upload.path, upload);
      return [...next.values()];
    });
    setImagePaths((current) => [
      ...current,
      ...uploads.map((image) => `./${image.path}`),
    ]);
  }

  async function saveArticle() {
    if (!slug.trim()) {
      setMessage("記事IDを入力してください");
      return;
    }
    setSaving(true);
    setMessage("");
    const response = await fetch("/api/editor/save", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug, fileName, title, description, date, thumbnail, content, images }),
    });
    const data = (await response.json()) as { prUrl?: string; error?: string };
    setSaving(false);
    if (!response.ok) {
      setMessage(data.error ?? "保存に失敗しました");
      return;
    }
    setMessage(`下書きのブランチとDraft PRを作成しました`);
    if (data.prUrl) window.open(data.prUrl, "_blank", "noopener,noreferrer");
  }

  function getPreviewImageSrc(src: string | Blob | undefined, images: ImageUpload[]) {
    if (typeof src !== "string") return undefined;

    let decoded = src;
    try {
      decoded = decodeURIComponent(src);
    } catch {
      // パーセントエンコードが無効な場合は元の文字列を使う。
    }

    const upload = images.find((image) =>
      decoded.includes(image.path) ||
      decoded.endsWith(image.path.replace(/^\.\//, "")) ||
      src.replace(/^\.\//, "").split(/[?#]/)[0] === image.path,
    );
    if (!upload) return src;
    return `data:${upload.mimeType || "application/octet-stream"};base64,${upload.base64}`;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-300 bg-white p-4">
        <div>
          <p className="text-sm text-neutral-500">GitHubログイン中</p>
          <p className="font-semibold">{login}</p>
        </div>
        <form action="/api/auth/logout" method="post">
          <button className="rounded-lg border border-neutral-300 px-4 py-2 text-sm" type="submit">ログアウト</button>
        </form>
      </header>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-neutral-300 bg-white p-4">
          <button type="button" onClick={newArticle} className="w-full rounded-lg bg-neutral-900 px-4 py-2 font-semibold text-white">
            新しい記事
          </button>
          <div className="mt-4 flex max-h-[70vh] flex-col gap-1 overflow-y-auto">
            {articles.map((article) => (
              <button
                key={article.slug}
                type="button"
                onClick={() => loadArticle(article.slug)}
                className={`rounded-lg px-3 py-2 text-left text-sm ${slug === article.slug ? "bg-neutral-100 font-semibold" : "hover:bg-neutral-50"}`}
              >
                {article.draft ? "[下書き] " : ""}{article.title}
              </button>
            ))}
          </div>
        </aside>

        <section className="flex min-w-0 flex-col gap-5">
          <div className="grid gap-4 rounded-2xl border border-neutral-300 bg-white p-5 md:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm">
              記事ID
              <input value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="example-article" className="rounded-lg border border-neutral-300 px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              タイトル
              <input value={title} onChange={(event) => setTitle(event.target.value)} className="rounded-lg border border-neutral-300 px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1 text-sm md:col-span-2">
              概要
              <input value={description} onChange={(event) => setDescription(event.target.value)} className="rounded-lg border border-neutral-300 px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              日付
              <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="rounded-lg border border-neutral-300 px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              サムネイル
              <input value={thumbnail} onChange={(event) => setThumbnail(event.target.value)} placeholder="./images/thumbnail.webp" className="rounded-lg border border-neutral-300 px-3 py-2" />
              {getPreviewImageSrc(thumbnail, images) !== thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getPreviewImageSrc(thumbnail, images)}
                  alt="サムネイルプレビュー"
                  className="mt-2 max-h-32 rounded-lg border border-neutral-200 object-contain"
                />
              )}
            </label>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <div>
              <h2 className="mb-2 font-semibold">本文</h2>
              <ArticleEditor
                initialMarkdown={content}
                onMarkdownChange={setContent}
                availableImages={[...new Set(imagePaths)]}
              />
            </div>
            <div className="min-w-0">
              <h2 className="mb-2 font-semibold">プレビュー</h2>
              <div className="article-body article-editor min-h-[480px] overflow-y-auto rounded-xl border border-neutral-300 bg-white px-5 py-4">
                <ReactMarkdown
                  {...getMarkdownSettings(slug || "preview")}
                  components={{
                    pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
                    p: ({ node, children }) => {
                      const first = node?.children[0];
                      const startsWithImage =
                        first?.type === "element" && first.tagName === "img";
                      return (
                        <p data-starts-with-image={startsWithImage || undefined}>
                          {children}
                        </p>
                      );
                    },
                    img: ({ src, alt, title }) => {
                      const previewSrc = getPreviewImageSrc(src, images);
                      const image = (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={previewSrc}
                          alt={alt ?? ""}
                          className={title?.trim() ? "mx-auto mb-0!" : undefined}
                        />
                      );
                      if (!title?.trim()) return image;
                      return (
                        <span className="block w-full">
                          {image}
                          <span className="text-muted mt-2 block text-center text-sm">
                            {title}
                          </span>
                        </span>
                      );
                    },
                    a: ({ href, ...props }) => (
                      <Link
                        {...props}
                        href={href}
                        className="link-underline font-normal text-blue-500 visited:text-blue-400"
                      />
                    ),
                    table: ({ children }) => (
                      <div className="my-4 max-w-full overflow-x-auto">
                        <table className="min-w-max">{children}</table>
                      </div>
                    ),
                  } satisfies Components}
                >
                  {content}
                </ReactMarkdown>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-300 bg-white p-5">
            <label className="flex flex-col gap-2 text-sm">
              画像を追加
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" multiple onChange={(event) => onImageChange(event.target.files)} />
            </label>
            {images.length > 0 && <p className="mt-2 text-sm text-neutral-500">追加予定: {images.map((image) => image.path).join("、")}</p>}
          </div>

          <div className="flex items-center gap-3">
            <button type="button" onClick={saveArticle} disabled={saving} className="rounded-lg bg-neutral-900 px-5 py-3 font-semibold text-white disabled:opacity-50">
              {saving ? "GitHubへ保存中..." : "下書きとして保存してDraft PRを作成"}
            </button>
            {message && <p className="text-sm" aria-live="polite">{message}</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
