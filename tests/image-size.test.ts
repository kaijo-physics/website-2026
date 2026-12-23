import assert from "node:assert/strict";
import { test } from "node:test";
import { articleImageStyle } from "../lib/articles/image-size.ts";

test("指定なしでは本文幅と原寸を上限にする", () => {
  assert.equal(articleImageStyle(undefined, undefined).width, "auto");
  assert.equal(articleImageStyle(undefined, undefined).maxWidth, "100%");
  assert.equal(articleImageStyle(undefined, undefined, 300).maxWidth, "min(100%, 300px)");
});

test("画像の横幅は数値と割合、高さは上限値として扱う", () => {
  assert.equal(articleImageStyle("400", undefined).width, 400);
  assert.equal(articleImageStyle("50%", undefined).width, "50%");
  assert.equal(articleImageStyle(undefined, 200).maxHeight, 200);
  assert.deepEqual(articleImageStyle(300, "200", 1200), {
    width: 300,
    maxWidth: "100%",
    maxHeight: 200,
  });
});

test("無効な値や任意のCSSを反映しない", () => {
  for (const value of [0, -1, "auto", "calc(1px)", "0%", "1;display:none"]) {
    assert.deepEqual(articleImageStyle(value, value), articleImageStyle(undefined, undefined));
  }
});
