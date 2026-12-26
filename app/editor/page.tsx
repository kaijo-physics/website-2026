import { getEditorSession } from "@/lib/editor/auth";
import type { Metadata } from "next";
import EditorApp from "@/app/editor/EditorApp";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function EditorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getEditorSession();
  const { error } = await searchParams;

  return (
    <main className="mx-auto min-h-[calc(100vh-200px)] max-w-[1400px] px-4 py-10">
      {!session ? (
        <section className="mx-auto max-w-lg rounded-3xl border border-neutral-300 bg-white p-8 text-center">
          <h1 className="text-2xl font-semibold text-neutral-900">記事編集GUI</h1>
          <p className="mt-3 text-neutral-600">GitHubアカウントでログインして記事を編集します。</p>
          <a
            href="/api/auth/github"
            className="mt-6 inline-flex rounded-lg bg-neutral-900 px-5 py-3 font-semibold text-white"
          >
            GitHubでログイン
          </a>
        </section>
      ) : (
        <EditorApp login={session.login} />
      )}
      {error && (
        <div className="mx-auto mt-4 max-w-lg rounded-lg bg-red-100 p-4 text-red-700">
          {({
            oauth: "GitHub認証がキャンセルされたか、stateの確認に失敗しました。",
            config: "OAuthまたはセッションの環境変数設定を確認してください。",
            token: "GitHubアクセストークンを取得できませんでした。",
            user: "GitHubユーザー情報を取得できませんでした。",
            forbidden: "指定したOrganizationのメンバーではないためログインできません。",
          } as Record<string, string>)[error] ?? "ログインに失敗しました。"}
        </div>
      )}
    </main>
  );
}
