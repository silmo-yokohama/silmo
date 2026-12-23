# 品質の決まり（silmo）

このリポジトリだけの品質の決まり。共通の部分は [品質の決まり](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/quality.md) に従う。

## 自動の検査

| 検査           | コマンド                                        | 確かめること                                                                            |
| -------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------- |
| フォーマット   | `npm run format:check`                          | 書式が Prettier の既定の形か。直すのは `npm run format`                                 |
| Lint           | `npm run lint`                                  | Next.js と React の書き方、`any` を使っていないか、フォルダを読む向き（共通の NEXT-02） |
| 型             | `npm run typecheck`                             | 型が合っているか。設定は [tsconfig.json](../../tsconfig.json)                           |
| 単体テスト     | `npm run test`                                  | 決まりとデータの読み出しが、仕様書のとおりか                                            |
| 文書のつながり | `npm run check:docs`                            | リンク、ID、`仕様:` と `設計:` の行                                                     |
| 組み立て       | `npm run build`                                 | 公開できる形に組み立てられるか                                                          |
| 秘密の鍵       | （CI だけ）                                     | 鍵やトークンの混入                                                                      |
| 危ない書き方   | GitHub の CodeQL（既定の設定）                  | 共通の QA-15                                                                            |
| 文章           | `npx --no-install lint-text --base origin/main` | 変えた文書の読みやすさ                                                                  |

手元では `npm run check` で回せる。秘密の鍵、危ない書き方、文章のほかを、上から順に回す。

CI の設定は [ci.yml](../../.github/workflows/ci.yml)。どのブランチに向けた PR でも、下書きでも動く。CodeQL は、main に向けた PR でだけ動く。

Lighthouse、axe、応答のヘッダーの採点は、CI では回さない。手で回すものと目標の数は、[品質の目標](../specs/overview.md) にある。

## コミットの前の検査

`.githooks/pre-commit` が、変えたファイルの書式と Lint、文書のつながり、文章を見る。有効にする手順は [AGENTS.md](../../AGENTS.md#作業の始めに) にある。

## テスト

- 置き場所と名前は共通の [QA-12](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/quality.md#qa-12)、期待値の決め方は [QA-13](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/quality.md#qa-13) に従う
- テストに、本物の経歴、客先の名前、問い合わせの中身を使わない。架空のものを作る
- microCMS を呼ばない。返ってくる形をまねたデータを渡す

## 作業する AI の権限

止めているものは [.claude/settings.json](../../.claude/settings.json) に書く。ゆるめる変更は、持ち主の OK が要る（共通の APV-05）。

| 止めているもの                                                | 止め方                                                                                                              |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| 鍵や環境変数のファイルを読むこと                              | ファイルの名前で止める                                                                                              |
| main へ直接 push すること、Vercel の CLI                      | コマンドの形で止める                                                                                                |
| Vercel のコネクタで、デプロイ、設定の変更、環境変数を見ること | 道具の名前で止める                                                                                                  |
| microCMS で消すこと、API やメンバーを変えること               | 道具の名前で止める                                                                                                  |
| microCMS の問い合わせ（contacts）を読むこと、書くこと         | 呼ぶ前に動くスクリプト [block-contacts.mjs](../../.claude/hooks/block-contacts.mjs) が、渡す API の名前を見て止める |

この設定が効くのは、このリポジトリを開いた Claude Code だけ。ほかの道具からも守れるように、Claude 用の API キーには、消す権限と問い合わせの権限を付けない（[鍵と変数の置き場所](../operations/environments.md#鍵と変数の置き場所)）。

## 止めている検査の決まり

なし。

## 書き方

- Next.js の作りは共通の [NEXT](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/nextjs.md) に従う
- サイトに出す文の書き方は、[全部の画面に共通の決まり](../specs/screens/README.md) の「文の書き方」にある
