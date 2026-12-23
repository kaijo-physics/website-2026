import { createHash } from "node:crypto";
import type { Article } from "@/lib/articles/types";

export function articleVersion({
  title,
  draft,
  date,
  description,
  thumbnailUrl,
  content,
}: Article) {
  return createHash("sha256")
    .update(
      JSON.stringify([title, draft, date, description, thumbnailUrl, content]),
    )
    .digest("hex");
}
