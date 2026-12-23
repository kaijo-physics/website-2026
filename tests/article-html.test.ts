import assert from "node:assert/strict";
import { test } from "node:test";
import type { Element } from "hast";
import rehypeSanitize from "rehype-sanitize";
import { unified } from "unified";
import { visit } from "unist-util-visit";

import { articleHtmlSchema } from "../lib/articles/article-html.ts";
import { parseMarkdown } from "../lib/articles/markdown.ts";

const sanitizer = unified().use(rehypeSanitize, articleHtmlSchema);

function elements(markdown: string) {
  const result: Element[] = [];
  visit(sanitizer.runSync(parseMarkdown(markdown)), "element", (node) => {
    result.push(node);
  });
  return result;
}

test("記事に埋め込めない要素は既定の許可リストにも優先して除外する", () => {
  const blocked = [
    "script", "style", "form", "title", "textarea", "base", "link",
    "meta", "object", "embed", "noscript", "html", "head", "body",
  ];
  for (const tag of blocked) {
    assert.ok(!articleHtmlSchema.tagNames.includes(tag), tag);
    const nodes = elements(`<${tag}>本文</${tag}>`);
    assert.ok(!nodes.some((node) => node.tagName === tag), tag);
  }
});

test("標準HTMLの文字装飾とiframeを残し、任意の装飾やイベント属性は除く", () => {
  const nodes = elements(
    '<small style="color:red">注</small><u>線</u><abbr title="test">T</abbr>' +
      '<bdi>字</bdi><bdo dir="rtl">ABC</bdo>\n\n' +
      '<iframe src="https://example.org/" width="400" onload="example()" srcdoc="text"></iframe>',
  );
  const find = (name: string) => {
    const node = nodes.find((item) => item.tagName === name);
    assert.ok(node, name);
    return node.properties;
  };
  assert.equal(find("small").style, undefined);
  find("u");
  assert.equal(find("abbr").title, "test");
  find("bdi");
  assert.equal(find("bdo").dir, "rtl");
  assert.deepEqual(find("iframe"), { src: "https://example.org/", width: 400 });
});

test("記事の電話リンクは残し、原稿のtargetは除去する", () => {
  const nodes = elements(
    '<a href="tel:0312345678" target="_blank">電話</a> [メール](mailto:info@example.org)',
  );
  assert.deepEqual(
    nodes.filter((node) => node.tagName === "a").map((node) => node.properties),
    [{ href: "tel:0312345678" }, { href: "mailto:info@example.org" }],
  );
});
