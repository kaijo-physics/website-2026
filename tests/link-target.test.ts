import assert from "node:assert/strict";
import { test } from "node:test";

import { linkTarget } from "../lib/link-target.ts";
import { SITE_URL } from "../lib/metadata.ts";

test("内部リンクとメール・電話には新しいタブを指定しない", () => {
  for (const href of [
    undefined, "", "/", "../about", "?page=2", "#section",
    SITE_URL.href, "//kaijo-physics.club/articles", "https://kaijo-physics.club:443/",
    "mailto:info@example.com", "tel:+81312345678",
  ]) {
    assert.deepEqual(linkTarget(href), { target: undefined, rel: undefined }, href);
  }
});

test("別オリジンのWebリンクだけを新しいタブで開く", () => {
  for (const href of [
    "https://example.org/", "http://example.org/", "//example.org/",
    "https://kaijo-physics.club.example.org/", "https://kaijo-physics.club:8080/",
  ]) {
    assert.deepEqual(linkTarget(href), {
      target: "_blank",
      rel: "noopener noreferrer",
    }, href);
  }
});
