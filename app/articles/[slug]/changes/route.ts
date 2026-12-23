import { watch } from "node:fs";
import path from "node:path";

import { ARTICLES_FOLDER, isSafePathPart } from "@/lib/articles/files";
import { getArticle } from "@/lib/articles/article-files";
import { articleVersion } from "../_version";

export async function GET(
  request: Request,
  { params }: RouteContext<"/articles/[slug]/changes">,
) {
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }
  const { slug } = await params;
  if (!isSafePathPart(slug) || !(await getArticle(slug))) {
    return new Response(null, { status: 404 });
  }

  const encoder = new TextEncoder();
  let dispose: () => void;
  const stream = new ReadableStream({
    start(controller) {
      let timer: ReturnType<typeof setTimeout>;
      let closed = false;
      async function notify() {
        try {
          const article = await getArticle(slug);
          if (article && !closed) {
            controller.enqueue(
              encoder.encode(`data: ${articleVersion(article)}\n\n`),
            );
          }
        } catch (error) {
          // 編集途中の不正な原稿は画面に反映せず、次の保存を待つ。
          console.warn(error);
        }
      }
      // エディタが保存時にファイルを置き換えても監視を続ける。
      const watcher = watch(path.join(ARTICLES_FOLDER, slug), (_, file) => {
        if (file && !file.endsWith(".md")) return;
        clearTimeout(timer);
        timer = setTimeout(notify, 200);
      });
      dispose = () => {
        closed = true;
        clearTimeout(timer);
        watcher.close();
        request.signal.removeEventListener("abort", dispose);
      };
      watcher.on("error", (error) => {
        dispose();
        controller.error(error);
      });
      request.signal.addEventListener("abort", dispose);
      if (request.signal.aborted) return dispose();
      void notify();
    },
    cancel() {
      dispose();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-store",
    },
  });
}
