import { SITE_URL } from "./metadata.ts";

// 相対URLも公開サイトのURLを基準に判定し、外部のWebページだけ別タブで開く。
export function linkTarget(href?: string) {
  const url = href && URL.canParse(href, SITE_URL) ? new URL(href, SITE_URL) : null;
  const external =
    url &&
    (url.protocol === "https:" || url.protocol === "http:") &&
    url.origin !== SITE_URL.origin;

  return {
    target: external ? "_blank" : undefined,
    rel: external ? "noopener noreferrer" : undefined,
  };
}
