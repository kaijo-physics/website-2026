"use client";

import { useRef, useState, type KeyboardEvent } from "react";

export default function ArticleEditor({
  initialMarkdown,
  onMarkdownChange,
  availableImages = [],
}: {
  initialMarkdown: string;
  onMarkdownChange: (markdown: string) => void;
  availableImages?: string[];
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestionRange, setSuggestionRange] = useState<{ start: number; end: number } | null>(null);
  const [suggestionIndex, setSuggestionIndex] = useState(0);

  function replaceSelection(before: string, after = "") {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const markdown = textarea.value;
    const selected = markdown.slice(start, end);
    const replacement = `${before}${selected}${after}`;
    const next = `${markdown.slice(0, start)}${replacement}${markdown.slice(end)}`;

    onMarkdownChange(next);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function prefixLines(prefix: string) {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const markdown = textarea.value;
    const lineStart = markdown.lastIndexOf("\n", start - 1) + 1;
    const nextLine = markdown.indexOf("\n", end);
    const lineEnd = nextLine === -1 ? markdown.length : nextLine;
    const lines = markdown.slice(lineStart, lineEnd);
    const replaced = lines
      .split("\n")
      .map((line) => `${prefix}${line}`)
      .join("\n");
    const next = `${markdown.slice(0, lineStart)}${replaced}${markdown.slice(lineEnd)}`;

    onMarkdownChange(next);
    requestAnimationFrame(() => textarea.focus());
  }

  function insertLink() {
    const href = window.prompt("リンク先URL");
    if (!href) return;
    replaceSelection("[", `](${href})`);
  }

  function insertImage() {
    const src = window.prompt("画像の相対パス（例: ./images/setup.webp）");
    if (!src) return;
    const alt = window.prompt("画像の代替テキスト", "") ?? "";
    const title = window.prompt("キャプション（省略可）", "")?.trim();
    replaceSelection("!", title ? `[${alt}](${src} "${title}")` : `[${alt}](${src})`);
  }

  function insertAvailableImage(src: string) {
    const alt = window.prompt("画像の代替テキスト", src.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "") ?? "";
    const title = window.prompt("キャプション（省略可）", "")?.trim();
    replaceSelection("!", title ? `[${alt}](${src} "${title}")` : `[${alt}](${src})`);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (suggestions.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setSuggestionIndex((current) =>
        event.key === "ArrowDown"
          ? (current + 1) % suggestions.length
          : (current - 1 + suggestions.length) % suggestions.length,
      );
      return;
    }

    if (suggestions.length && (event.key === "Enter" || event.key === "Tab")) {
      event.preventDefault();
      applySuggestion(suggestions[suggestionIndex] ?? suggestions[0] ?? "");
      return;
    }

    if (suggestions.length && event.key === "Escape") {
      setSuggestions([]);
      setSuggestionRange(null);
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      replaceSelection("  ", "");
      return;
    }

    if (!(event.ctrlKey || event.metaKey)) return;

    if (event.key.toLowerCase() === "b") {
      event.preventDefault();
      replaceSelection("**", "**");
    } else if (event.key.toLowerCase() === "i") {
      event.preventDefault();
      replaceSelection("*", "*");
    } else if (event.key.toLowerCase() === "k") {
      event.preventDefault();
      insertLink();
    }
  }

  function updateSuggestions(markdown: string, cursor: number) {
    const beforeCursor = markdown.slice(0, cursor);
    const lineStart = beforeCursor.lastIndexOf("\n") + 1;
    const currentLine = beforeCursor.slice(lineStart);
    const tokenStartInLine = currentLine.lastIndexOf("./");
    if (tokenStartInLine < 0) {
      setSuggestions([]);
      setSuggestionRange(null);
      return;
    }

    const tokenStart = lineStart + tokenStartInLine;
    const rawToken = beforeCursor.slice(tokenStart);
    const token = rawToken.split(/[\s()[\]{}"'`]/)[0] ?? "";
    const matches = availableImages
      .map((image) => image.startsWith("./") ? image : `./${image.replace(/^\/+/, "")}`)
      .filter((image) => image.toLowerCase().startsWith(token.toLowerCase()));
    setSuggestions(matches.slice(0, 8));
    setSuggestionRange(matches.length ? { start: tokenStart, end: cursor } : null);
    setSuggestionIndex(0);
  }

  function applySuggestion(src: string) {
    if (!suggestionRange) return;
    const range = suggestionRange;
    const markdown = textareaRef.current?.value ?? initialMarkdown;
    const next = `${markdown.slice(0, range.start)}${src}${markdown.slice(range.end)}`;
    onMarkdownChange(next);
    setSuggestions([]);
    setSuggestionRange(null);
    requestAnimationFrame(() => {
      const textarea = textareaRef.current;
      textarea?.focus();
      textarea?.setSelectionRange(range.start + src.length, range.start + src.length);
    });
  }

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-300 bg-white">
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 p-2">
        <button
          type="button"
          onClick={() => prefixLines("## ")}
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100"
          aria-label="見出し"
        >
          見出し
        </button>
        <button
          type="button"
          onClick={() => replaceSelection("**", "**")}
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100"
          aria-label="太字"
        >
          太字
        </button>
        <button
          type="button"
          onClick={() => replaceSelection("*", "*")}
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100"
          aria-label="斜体"
        >
          斜体
        </button>
        <button
          type="button"
          onClick={() => prefixLines("- ")}
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100"
          aria-label="リスト"
        >
          リスト
        </button>
        <button
          type="button"
          onClick={() => prefixLines("1. ")}
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100"
          aria-label="番号"
        >
          番号
        </button>
        <button
          type="button"
          onClick={() => prefixLines("> ")}
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100"
          aria-label="引用"
        >
          引用
        </button>
        <button
          type="button"
          onClick={() => replaceSelection("```\n", "\n```")}
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100"
          aria-label="コード"
        >
          コード
        </button>
        <button
          type="button"
          onClick={insertLink}
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100"
          aria-label="リンク"
        >
          リンク
        </button>
        <button
          type="button"
          onClick={insertImage}
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100"
          aria-label="画像"
        >
          画像
        </button>
        {availableImages.length > 0 && (
          <details className="relative">
            <summary className="cursor-pointer rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100">
              画像一覧
            </summary>
            <div className="absolute z-10 mt-1 flex max-h-64 w-72 flex-col gap-1 overflow-y-auto rounded-lg border border-neutral-300 bg-white p-2 shadow-lg">
              {availableImages.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => insertAvailableImage(src)}
                  className="rounded px-2 py-1 text-left text-xs hover:bg-neutral-100"
                >
                  {src}
                </button>
              ))}
            </div>
          </details>
        )}
      </div>
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={initialMarkdown}
          onChange={(event) => {
            onMarkdownChange(event.target.value);
            updateSuggestions(event.target.value, event.target.selectionStart);
          }}
          onKeyDown={handleKeyDown}
          spellCheck
          placeholder="記事本文をMarkdownで書いてください..."
          className="block min-h-[480px] w-full resize-y bg-white px-5 py-4 font-mono text-sm leading-7 text-neutral-800 outline-none"
        />
        {suggestions.length > 0 && (
          <div className="absolute z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-neutral-300 bg-white shadow-lg">
            {suggestions.map((src, index) => (
              <button
                key={src}
                type="button"
                onClick={() => applySuggestion(src)}
                className={`block w-full px-4 py-2 text-left text-sm hover:bg-neutral-100 ${
                  index === suggestionIndex ? "bg-neutral-100" : ""
                }`}
              >
                {src}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
