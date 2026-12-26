"use client";

import { useEffect } from "react";
import { marked } from "marked";
import TurndownService from "turndown";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

const turndown = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced" });

export default function ArticleEditor({
  initialMarkdown,
  onMarkdownChange,
}: {
  initialMarkdown: string;
  onMarkdownChange: (markdown: string) => void;
}) {
  const initialHtml = marked.parse(initialMarkdown, { async: false }) as string;
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      LinkExtension.configure({ openOnClick: false }),
      ImageExtension,
      Placeholder.configure({ placeholder: "記事本文を書いてください..." }),
    ],
    content: initialHtml,
    onUpdate({ editor: currentEditor }) {
      onMarkdownChange(turndown.turndown(currentEditor.getHTML()));
    },
  });

  useEffect(() => {
    if (!editor) return;
    const html = marked.parse(initialMarkdown, { async: false }) as string;
    editor.commands.setContent(html);
  }, [initialMarkdown, editor]);

  if (!editor) return <div className="min-h-80 rounded-xl border border-neutral-300 p-4">読み込み中...</div>;

  const action = (name: string, run: () => void) => (
    <button
      type="button"
      onClick={run}
      className="rounded-md border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-100"
      aria-label={name}
    >
      {name}
    </button>
  );

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-300 bg-white">
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 p-2">
        {action("見出し", () => editor.chain().focus().toggleHeading({ level: 2 }).run())}
        {action("太字", () => editor.chain().focus().toggleBold().run())}
        {action("斜体", () => editor.chain().focus().toggleItalic().run())}
        {action("リスト", () => editor.chain().focus().toggleBulletList().run())}
        {action("番号", () => editor.chain().focus().toggleOrderedList().run())}
        {action("引用", () => editor.chain().focus().toggleBlockquote().run())}
        {action("コード", () => editor.chain().focus().toggleCodeBlock().run())}
        {action("リンク", () => {
          const href = window.prompt("リンク先URL");
          if (href) editor.chain().focus().setLink({ href }).run();
        })}
        {action("画像", () => {
          const src = window.prompt("画像の相対パス（例: ./images/setup.webp）");
          if (src) editor.chain().focus().setImage({ src }).run();
        })}
      </div>
      <EditorContent editor={editor} className="article-editor min-h-[480px] px-5 py-4" />
    </div>
  );
}
