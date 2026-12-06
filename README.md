# 麻雀レビュー検討リスト（Miai＋極雀）

極雀（Gokujan）／Miai（riichi.miai.moe）のAIレビューから、AIと判断が分かれた手を抽出して一覧で検討するツールです。Museを使わず、通常のWebサイトとして公開できます。

※ このツールは極雀・Miai公式とは関係のない非公式の個人ツールです。動作や解析結果の正確性は保証しません。

## 使い方

- レビューURL（またはレビューID）を貼って「読み込む」
  - Miai：ブラウザが直接取得して変換します
  - 極雀：`/api/gokujan` が代わりに取得し、ブラウザ内で変換します（APIが有効なホスティングが必要）
- JSON貼り付け読み込みも可能（Miai／極雀の生データJSON、検討リスト形式JSON）
- 確認済みチェックはページを開いている間だけ保持され、ページを離れる／再読み込みするとリセットされます（保存はされません）
- レビューを開くとURLが `/gokujan/<レビューID>` または `/miai/<レビューID>` に変わります。そのURLを直接開く／再読み込みしても、同じレビューが自動で読み込まれます（Vercelの rewrite 設定 `vercel.json` が必要）
- 詳細では推奨候補の全リストと、立直候補がある手では「立直の内訳（宣言牌ごとの割合）」が表示されます

## 構成

| パス | 内容 |
|---|---|
| `index.html` | 本体（単一ファイル。変換ロジックも内蔵） |
| `assets/tiles/` | 牌画像（CC0のFluffyStuff製SVGセット） |
| `api/gokujan.js` | 極雀取得用サーバーレス関数（Vercel形式） |

## デプロイ

### Vercel（推奨・無料・極雀URL読み込み対応）

1. [vercel.com](https://vercel.com) で GitHub アカウントでサインイン
2. 「Add New → Project」でこのリポジトリを Import
3. 設定は変更せず「Deploy」
4. `https://<プロジェクト名>.vercel.app` で公開されます。以後は GitHub へ push するたびに自動デプロイされます

### GitHub Pages（静的のみ）

リポジトリの Settings → Pages で `main` ブランチのルートを公開先に指定すると静的サイトとして出せます。ただしAPI関数が動かないため、極雀のURL読み込みは使えません（MiaiのURL読み込みと、極雀のJSON貼り付け読み込みは使えます）。

## 注意

- 極雀の `jsonUrl` にはトークンが含まれるため、API関数は jsonUrl 自体をクライアントへ返しません（取得した解析データJSONにはトークンは含まれていません）。jsonUrl のホスト検証（https・gokujan.com のみ）も関数側で行います。
- 極雀・Miai とも公式の公開APIではないため、利用は各サービスの規約の範囲で、リクエストは常識的な頻度に留めてください。
- 牌画像は [riichi-mahjong-tiles](https://github.com/FluffyStuff/riichi-mahjong-tiles)（FluffyStuff作、CC0／パブリックドメイン）を使用しています。
