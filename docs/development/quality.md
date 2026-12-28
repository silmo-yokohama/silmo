# 品質の決まり（silmo）

このリポジトリだけの品質の決まり。共通の部分は [品質の決まり](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/quality.md) に従う。

## 自動の検査

| 検査           | コマンド                                        | 確かめること                                                                                                   |
| -------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| フォーマット   | `npm run format:check`                          | 書式が Prettier の既定の形か。直すのは `npm run format`                                                        |
| Lint           | `npm run lint`                                  | Next.js と React の書き方、`any` を使っていないか、フォルダを読む向き（共通の NEXT-02）                        |
| 型             | `npm run typecheck`                             | 型が合っているか。設定は [tsconfig.json](../../tsconfig.json)                                                  |
| 単体テスト     | `npm run test`                                  | 決まりとデータの読み出しが、仕様書のとおりか。通っていない行も記録に出す                                       |
| 文書のつながり | `npm run check:docs`                            | リンク、ID、`仕様:` と `設計:` の行                                                                            |
| 組み立て       | `npm run build`                                 | 公開できる形に組み立てられるか。`npm run check` では、鍵がなくても回せるように架空の見本で組み立てる           |
| PR の題と版    | （CI だけ）                                     | 題の形と、更新履歴に足した番号がこれから出る版と同じか（[版とリリースノート](workflow.md#版とリリースノート)） |
| 秘密の鍵       | （CI だけ）                                     | 鍵やトークンの混入                                                                                             |
| 危ない書き方   | GitHub の CodeQL（既定の設定）                  | 共通の QA-15                                                                                                   |
| 文章           | `npx --no-install lint-text --base origin/main` | 変えた文書の読みやすさ                                                                                         |

手元では `npm run check` で回せる。PR の題と版、秘密の鍵、危ない書き方、文章のほかを、上から順に回す。

CI の設定は [ci.yml](../../.github/workflows/ci.yml)。どのブランチに向けた PR でも、下書きでも動く。main に入ったあとも、もう一度回る。CodeQL は、main に向けた PR でだけ動く。PR の題と版の検査は [version.yml](../../.github/workflows/version.yml) にあり、これも main に向けた PR でだけ動く。中身は共通の [release/check](https://github.com/silmo-yokohama/dev-guideline/blob/v1/release/README.md) にある。

点数を出すだけの計測は、下の [Lighthouse の計測](#lighthouse-の計測) にある。CI で回さず、手で回すものと、目標の数は、[品質の目標](../specs/overview.md#ovw-quality-品質の目標) にある。

## Lighthouse の計測

PR を出したときと直したときに、[lighthouse.yml](../../.github/workflows/lighthouse.yml) が、[品質の目標](../specs/overview.md#ovw-quality-品質の目標) の「速さ」を測る。落ちたことに早く気づくためのもので、合格と不合格を決める検査ではない。

- **見るところ:** PR のコメント「Lighthouse の点数」。1つのコメントを、push のたびに書き直す。フォークからの PR ではコメントを書けないので、実行の画面のまとめで見る
- **測るもの:** sitemap.xml に載っている全部のページを、スマホの条件で1回ずつ。目標に届かないか測れなかったページは、あと2回測り、性能の点がまん中の回を出す。最初のページを3回とも測れなければ、そこでやめる
- **本番の点との違い:** 架空の見本で組み立て、GitHub の機械の中で動かして測る。本物の経歴の量、Vercel の速さ、解析の重さは入らない。公開したサイトの点は、公開したあとに手で測る
- **マージを止めない:** 点が低くても、測るのに失敗しても、検査の印は合格になる。測れなかったことは、コメントに書く。[main の守り](../operations/runbook.md#main-の守りを置く) の必須の検査にも入れない。待つのは、測り終わるまでの3分ほどだけ
- **低い点が出たとき:** コメントに並ぶ、点を下げた項目を見る。その PR で下がったなら、入れる前に直す。前からなら issue にする
- **手元で測る:** Chrome を入れて、`npm run build:sample` のあとに `npm run lighthouse`。Chrome の場所は、環境変数 `CHROME_PATH` で変えられる
- **権限:** PR のコードを動かすジョブには、読む権限だけを渡す。コメントを書く権限は、コードを動かさない別のジョブだけに渡す

## コミットの前の検査

`.githooks/pre-commit` が、変えたファイルの書式と Lint、文書のつながり、文章を見る。有効にする手順は [AGENTS.md](../../AGENTS.md#作業の始めに) にある。

## テスト

- 1つの対象に決まらない検査（TypeScript と CSS の寸法を合わせるものなど）は `tests/` に置く
- 置き場所と名前は共通の [QA-12](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/quality.md#qa-12)、期待値の決め方は [QA-13](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/quality.md#qa-13) に従う
- 通っていない行は、`npm run test` の終わりの表で見る。決まりとデータの読み出し（`src/domain`、`src/data`）に、テストのない決まりが増えていないかを見る。画面の部品はブラウザで動かして見るので、数の目標は置かない
- テストに、本物の経歴、客先の名前、問い合わせの中身を使わない。架空のものを作る
- microCMS を呼ばない。返ってくる形をまねたデータを渡す

## 作業する AI の権限

本番と、秘密と、問い合わせに触れる操作を、道具の設定で止める。ゆるめる変更は、持ち主の OK が要る（共通の APV-05）。

| 止めているもの                                                                                                                                       | 止め方                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 鍵や環境変数のファイルを読むこと                                                                                                                     | [settings.json](../../.claude/settings.json) が、ファイルの名前で止める                                                                          |
| Vercel の CLI。Vercel と microCMS の API を `curl` で直接呼ぶこと                                                                                    | settings.json が、コマンドの形で止める                                                                                                           |
| Vercel のコネクタで、デプロイ、設定の変更、環境変数やトークンを見ること                                                                              | [guard-production.mjs](../../.claude/hooks/guard-production.mjs) が、読むだけの道具のほかを全部止める                                            |
| microCMS のコネクタで、消すこと、公開の状態を変えること、API や権限やメディアを変えること                                                            | 同じスクリプトが、読む、足す、直す道具のほかを全部止める                                                                                         |
| microCMS の問い合わせ（contacts）を読むこと、書くこと                                                                                                | 同じスクリプトが、careers、sandboxes、profile を指していない呼び出しを全部止める。API やメディアの一覧を見るだけの道具は、中身を返さないので通す |
| 名前に gcp、gcloud、google cloud を含むコネクタで、死活監視の設定を読むことのほか、全部                                                              | 同じスクリプトが、死活監視の設定を読むコマンドのほかを全部止める                                                                                 |
| Google Cloud の CLI（`gcloud`、`bq`、`gsutil`）。死活監視の API を `curl` で直接呼ぶこと                                                             | settings.json が、コマンドの形で止める                                                                                                           |
| main へ直接 push すること                                                                                                                            | [pre-push](../../.githooks/pre-push) が、push の先を見て止める。`--no-verify` は settings.json で止める                                          |
| GitHub の main の守り、既定のブランチ、公開の範囲を変えること。検査の合格の印を、自分で付けること                                                    | settings.json が、`gh` と `curl` のコマンドの形で止める。偽の印を防ぐ本体は、main の守りで検査の出どころを決めること。settings.json は、その補い |
| GitHub の、公開した版とタグと issue を消すこと。CI の鍵と変数を見ること、変えること。外への通知（webhook）を見ること、足すこと、変えること、消すこと | settings.json が、`gh` と `git push` のコマンドの形で止める。`curl` の形は止めていない                                                           |

- スクリプトは、呼び出しの形が読めなくて確かめられないときも止める
- コマンドの形で止めるのは、よくある打ち方だけ。別の打ち方までは防げない。確実に守れるのは、鍵の権限で付けていないことだけ。Claude 用の API キーには、消す権限と問い合わせの権限を付けない（[鍵と変数の置き場所](../operations/environments.md#鍵と変数の置き場所)）
- webhook を止める形は、`.claude/hooks/` のファイルを `gh api` で読むことにも当たる。読むときは `git` を使う
- 管理画面をブラウザで開く操作は、道具の設定では止めていない。[サービスの設定を変えるとき](../operations/environments.md#サービスの設定を変えるとき) の決まりだけで守る。持ち主のサインインで動くので、鍵の権限でも限れない
- GitHub の main の守りは、[手順書](../operations/runbook.md#main-の守りを置く) の形で置いてある。中身は、手順書の「できたかの確かめ方」で見られる
- main の守りは、リポジトリの管理の権限があれば外せる。作業する AI は持ち主のアカウントで GitHub につながるので、この権限も付いてくる。止めているのは、上の表のコマンドの形と、「自分では外さず、持ち主に画面で操作してもらう」という決まり。権限のない認証に替えるかは、[未決のこと](../roadmap.md#未決のこと) にある
- Google Cloud を変えるのは、インフラを受け持つ Claude だけ。このリポジトリの外で、インフラの決まりに従って動く（[変えるときの決まり](../operations/environments.md#claude-が本番のデータに書いてよい範囲)）。上の道具では止められない。持ち主のアカウントでつながるので、死活監視のほかのものも変えられる権限が付いてくる。権限をしぼった認証に替えるかは、[未決のこと](../roadmap.md#未決のこと) にある
- settings.json とスクリプトが効くのは、このリポジトリを開いた Claude Code だけ。pre-push は、[作業の始めに](../../AGENTS.md#作業の始めに) の手順を済ませた所でだけ効く

## 止めている検査の決まり

なし。

## 書き方

- Next.js の作りは共通の [NEXT](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/nextjs.md) に従う
- サイトに出す文の書き方は、[全部の画面に共通の決まり](../specs/screens/README.md) の「文の書き方」にある
