# 記事のMarkdown設計方針

[記事の書き方](CONTRIBUTING.md) · [サイトの仕組み](structure.md)

**GitHubで読める原稿を基本に、部活サイトでは作品や実験を伝えやすくする機能を加えます。** デザインと互換性を同じくらい重視します。GitHubと部活サイトで見た目が変わっても、同じ原稿から本文を読み、写真を見て、資料や動画にたどり着けることを目指します。

## GitHubに合わせる範囲

基準はGitHubのリポジトリで `.md` ファイルを開いたときの表示です。[GitHub Flavored Markdown（GFM）](https://github.github.com/gfm/) の仕様に加えて、[GitHub側のHTMLの制限](https://github.com/github/markup#github-markup)も考慮します。すべてのタグや属性の挙動が現時点で一致しているわけではありません。

- 見出し、表、タスクリスト、コード、画像、リンクなどは通常のMarkdownで書きます。必要に応じて[許可されている標準HTML](#部活サイトの許可リスト全101種類)を使います。
- 原稿に独自記法、サイト専用のCSSクラス、Reactコンポーネントを追加しません。文字の大きさ、余白、配色、スマホでの表示はサイト側で整えます。
- 記事内の画像は原稿からの相対パスで指定します。記事IDや公開先のURLが変わっても、原稿と画像を一緒に移動できます。

## 今ある追加機能

### 動画と外部コンテンツ

**YouTubeの自動埋め込みと `iframe` は、今後も維持するサイト独自の機能です。**

YouTubeは動画のURLだけを独立した段落に書きます。GitHubではリンクから動画を開けて、部活サイトでは本文中で再生できます。

```md
## 動作映像

https://www.youtube.com/watch?v=yAF7PvKQYYk
```

`youtu.be` の短縮URLや、YouTubeの `shorts`、`live`、`embed` 形式にも対応しています。文章中のリンクや `[動作映像](URL)` のような説明付きリンクはプレーヤーに変換しません。

外部のデモなどは、提供元の共有メニューにある `<iframe>` を貼り付けられます。GitHubで埋め込みが表示されなくても内容にたどり着けるように、通常のリンクも添えてください。埋め込み先の設定によっては、部活サイトでも表示できないことがあります。

### 同じ原稿に対してサイトが加える表示

| 原稿に書くもの | 部活サイトでの表示 |
| --- | --- |
| 独立した段落に置いたHTTP・HTTPSのURL | YouTube以外はリンクカード。取得できたタイトルやOGP画像も表示 |
| `![装置の全体像](images/setup.png "完成した装置")` | 引用符内の説明を画像の下に表示。角括弧内は代替テキストとして使用 |
| 見出し | ページ内リンクと記事の目次を生成 |
| 言語名付きのコードブロック | コードの色分けとコピーボタン |
| 数式 | KaTeXで表示。GitHubと使える数式コマンドが異なる場合あり |
| 横に長い表 | 表の部分だけ横スクロール |
| 記事フォルダ内の静止画 | 本番環境で対象画像を最適化。原稿には元画像のパスを記載 |

記事冒頭の `title`、`date`、`draft`、`thumbnail` はサイトが記事の管理に使う情報です。書き方は[投稿ガイド](CONTRIBUTING.md)にまとめています。

## HTMLを選ぶ基準

**GitHubで読める原稿を優先し、標準HTMLで表現できる補足や装飾は部活サイトでも使えるようにします。** たとえば `<small>注記</small>` は部活サイトで小さく表示され、GitHubでは「注記」という本文が残ります。`u` と `abbr` も許可します。下線や略語の説明がなくても伝わるよう、大切な情報は本文にも書いてください。

1. 原稿の一部分を表す要素は、GitHubでタグが除去されることだけを理由に外しません。
2. 文書全体の設定、スクリプトやスタイルの実行・適用、フォーム送信、特殊な構文解析に関わる要素は制限します。外部の埋め込みは `iframe` に絞ります。
3. タグと属性は別々に判断します。要素を許可しても、任意のCSS、イベント属性、外部リソースの読み込みまで許可されるわけではありません。
4. サイト固有の機能を増やすときは、GitHubでの表示と既存原稿への影響を確認し、採用の判断を管理者に委ねます。

### GitHubの制限をどう読むか

[GFMの仕様 §6.11](https://github.github.com/gfm/#disallowed-raw-html-extension-) は、内側のHTMLの解釈が変わる9要素のタグを文字として表示します。このうち `iframe` は部活サイトの例外です。`xmp`、`noembed`、`noframes`、`plaintext` はもともとサイトの許可リストにありません。残りの4要素は下表の明示的な除外対象です。

GitHubではこの処理に加えて[HTMLのサニタイズ](https://github.com/github/markup)が行われます。以下の「タグ除去」は、今回の変換で要素が残らなかったという意味です。除去理由をGitHubが個別に公表しているとは限りません。

### 部活サイトで明示的に除外する14要素

| 要素 | 部活サイトで除外する理由 | GitHub |
| --- | --- | --- |
| `script` | 原稿に書いたJavaScriptの実行を防ぐ | GFMで文字化 |
| `style` | 記事からページ全体の見た目を変更させない | GFMで文字化 |
| `title` | ページ名は記事のメタデータで管理する | GFMで文字化 |
| `textarea` | 内側がテキストとして扱われ、閉じ忘れると後続の本文まで巻き込む | GFMで文字化 |
| `form` | 記事内に入力内容の送信先を設けない | タグ除去 |
| `base` | ページ全体の相対URLの基準を記事から変更させない | タグ除去 |
| `link` | スタイルシートなどの読み込みをサイト側で管理する | タグ除去 |
| `meta` | ページのメタ情報をサイト側で管理する | タグ除去 |
| `object`、`embed` | 外部コンテンツの埋め込み方法を増やさない | タグ除去 |
| `noscript` | スクリプトの有効・無効で内部の解釈が変わる | タグ除去 |
| `html`、`head`、`body` | 記事本文はページの一部分で、文書の外枠はサイトが生成する | 変換結果に残らない |

部活サイトではHTMLを解析した後に許可リストを適用します。`script`、`style`、`title` は中身ごと削除します。ほかの未許可要素は通常、タグを外して子要素や文字を残します。タグを除去しても、閉じ忘れなどで崩れたMarkdownの構造は復元されません。HTMLの書き方を紹介するときはコードブロックを使ってください。未許可タグを使っただけで原稿チェックがエラーになる仕組みではありません。

### 部活サイトの許可リスト全101種類

[GitHub公式Markdown API](https://docs.github.com/en/rest/markdown/markdown) の `POST /markdown` に `mode: "gfm"` で最小限のHTML例を送り、返されたHTMLに同名の要素があるか確認しました。表やリストの子要素は親要素と一緒に検証しました。以下はこのサイトの許可タグを対象にした実測で、GitHub全体の保証ではありません。属性値、入れ子、GitHub.comのCSSによって表示が変わります。

#### GitHubでも要素が残った54種類

| 用途 | 要素 |
| --- | --- |
| 見出し・本文 | `h1` `h2` `h3` `h4` `h5` `h6` `p` `br` `hr` `div` `span` `section` `blockquote` `pre` |
| 文字・引用・ルビ | `b` `strong` `i` `em` `s` `strike` `del` `ins` `mark` `sub` `sup` `q` `kbd` `code` `samp` `tt` `var` `ruby` `rt` `rp` |
| リンク・画像・動画 | `a` `img` `picture` `source` `video` |
| リスト | `ol` `ul` `li` `dl` `dt` `dd` |
| 表 | `table` `thead` `tbody` `tfoot` `tr` `th` `td` |
| 折りたたみ | `details` `summary` |

#### 部活サイトで許可し、GitHubでは同じ要素が残らなかった47種類

| 用途 | 要素 |
| --- | --- |
| 文字・意味・改行 | `abbr` `bdi` `bdo` `cite` `data` `dfn` `small` `time` `u` `wbr` |
| 図と表 | `figure` `figcaption` `caption` `col` `colgroup` |
| 文書内の区分 | `address` `article` `aside` `footer` `header` `hgroup` `main` `nav` `search` |
| 音声・描画・画像マップ | `audio` `track` `canvas` `area` `map` |
| 入力・状態表示 | `button` `datalist` `fieldset` `input` `label` `legend` `meter` `optgroup` `option` `output` `progress` `select` `selectedcontent` |
| 操作・テンプレート | `dialog` `menu` `slot` `template` |
| 外部埋め込み（GFMで文字化） | `iframe` |

手書きの `input` は、部活サイトでは操作できないチェックボックスに限定されます。GitHubで同じタグが消えても、Markdownのタスクリスト `- [ ] 項目` は両方で使えます。

### 属性と実際の表示

| 原稿の指定 | GitHubでの確認結果 | 部活サイト |
| --- | --- | --- |
| `img width="400"`、`width="50%"` | 幅を保持し、通常の画像に最大幅100%を付加 | 数値はpx、割合は本文の表示領域に対する幅。本文幅が上限 |
| `img height="300"` | 高さを保持し、通常の画像に高さ自動・最大高さ300pxを付加 | 数値を最大高さ（px）として適用し、画像の縦横比を維持 |
| `img title` | 属性を保持 | 説明を画像の下に表示。`title` 要素の制限とは別 |
| `align` | `div`、`p`、`img` で保持 | `div` では残るが、`p` と `img` は表示処理で引き継がない |
| `table` の幅・配置、セル結合 | `width`、`align`、セルの `colspan`、`rowspan` を保持 | 表全体の属性は引き継がず、セル結合は有効 |
| `picture` 内の `source` | `srcset`、`media`、`type` を保持 | `type` は除去。`srcset` は記事画像のパス変換対象外 |
| `video` | `src`、`controls`、`muted` を保持 | この3属性を除去。`audio` の `src` も除去。動画・音声ファイルは記事画像の配信対象外 |
| `iframe` | 埋め込み不可 | `src`、幅、高さ、`allow`、`allowfullscreen`、`frameborder`、`loading`、`referrerpolicy`、`sandbox` などを許可。埋め込み先のドメイン限定や `sandbox` の自動付与は行わない |
| `details open`、`ol start` | 保持 | 保持 |
| 任意の `style`、`class`、イベント属性 | 原稿の指定は制限 | 任意指定は不可。コードの言語や数式などに必要なクラスと、テスト記事の `span.demo-css-animation` は例外 |

### その他の互換性の違い

- **リンクと見出し**　GitHubの[見出しリンクと相対リンク](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax)はリポジトリ内での閲覧を前提とします。サイトの見出しIDは既定で `article-section-1` などの連番です。別の原稿への相対リンクは記事URLに自動変換されません。原稿の `target` は無視し、[サイト共通のリンクの開き方](structure.md#リンクの開き方)に従います。
- **画像**　GitHubで通常の画像に付く元画像へのリンクはサイトでは自動生成されません。サイズ未指定なら原寸を上限に、本文幅を超えた画像だけ縮小します。画像は引き続きブロック表示です。
- **数式と図**　GitHubの[数式表示](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions)はMathJax、部活サイトはKaTeXです。GitHubの[図の描画](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams)に使うMermaid、GeoJSON、TopoJSON、ASCII STLはサイトではコードとして表示します。GitHubのアラートや絵文字コードにも専用の変換はありません。

## 機能を追加するときの判断基準

1. GitHubで読める既存の記法で表現できるかを先に確認します。
2. サイトだけで表示を変える場合は、原稿に専用の指定を増やさず、表示処理や共通CSSで対応します。
3. GitHubと表示が異なる機能には、GitHubでも内容を確認できる書き方を用意し、このページの一覧に追記します。

実装を確認する場合は、[Markdownの解析](../lib/articles/markdown.ts)、[HTMLの許可設定](../lib/articles/article-html.ts)、[変換処理](../app/articles/%5Bslug%5D/_components/markdown-settings.ts)、[本文の表示処理](../app/articles/%5Bslug%5D/_components/ArticleBody.tsx)、[動画とリンクカード](../app/articles/%5Bslug%5D/_components/LinkPreview.tsx)を参照してください。
