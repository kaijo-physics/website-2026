# 海城中学高等学校 物理部 公式サイト

[物理部の公式サイト](https://kaijo-physics.club) のソースコードと記事を管理しています。部員の作品や実験の記録、活動内容、入部・見学の案内を掲載しています。

## ドキュメント

- [記事の書き方](docs/CONTRIBUTING.md) — 下書きの作成からプルリクエスト、公開まで
- [サイトの仕様と実装方針](docs/policy.md) — リンク、記事一覧、公開範囲、画像、検索結果とSNS共有
- [Markdownの設計方針](docs/markdown.md) — GitHubとの互換性と部活サイトの追加機能
- [サイトの仕組み](docs/structure.md) — フォルダ構成、記事と画像の表示、ビルド設定
- [引き継ぎガイド](docs/handover.md) — 現行サイトを使い続ける場合と、一から作り直す場合

仕様を変更する場合は、同じプルリクエストで対応する文書も更新します。詳しい説明は一か所にまとめ、ほかの文書からは該当する見出しにリンクします。

## 手元で起動する

Node.js 24 と npm を用意し、リポジトリのルートで実行します。

```bash
npm ci
npm run dev
```

ブラウザで [localhost:3000](http://localhost:3000) を開きます。

## 記事編集GUI

ブラウザで [localhost:3000/editor](http://localhost:3000/editor) を開きます。

GitHub OAuthを使う場合は、`.env.example` を `.env.local` としてコピーし、GitHub OAuth AppのクライアントID・シークレット、編集を許可するOrganization名、セッション用のランダムな秘密鍵を設定します。Organizationのメンバーだけがログインできます。

保存すると、記事本文を `draft: true` の下書きとして保存し、作業ブランチとDraft PRを作成します。
