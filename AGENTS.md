# silmo：AI が最初に読む案内

持ち主の経歴を、コードエディタ風の画面で見せるサイト silmo.jp。同業のエンジニアと、客先やエージェントが見る。

このファイルは道案内だけを書く。中身はリンク先が正本で、ここには写さない。

## 共通の決まり

持ち主の開発リポジトリで共通の決まりは、[silmo-yokohama/dev-guideline](https://github.com/silmo-yokohama/dev-guideline/blob/v1/README.md) にある。ルールには ID（例: `AGT-03`）と強さが付いていて、一覧は [INDEX.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/INDEX.md) にある。作業の前に読む。このリポジトリの決まりと共通の決まりの関係は、共通の [各リポジトリとの関係](https://github.com/silmo-yokohama/dev-guideline/blob/v1/README.md#各リポジトリとの関係) のとおり。

```bash
gh api "repos/silmo-yokohama/dev-guideline/contents/README.md?ref=v1" -H "Accept: application/vnd.github.raw"
```

共通の決まりを読めないときは、作業を始めずに持ち主へ伝える。決まりを知らないまま進めないため。

共通の決まりに出てくる「SilMo さん」は、このリポジトリの文書で「持ち主」と書く人と同じ。

## 作業の前に読むもの

| 知りたいこと                                      | 正本                                                                                                         |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| ルールの形、強さ、上書き                          | [共通: README.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/README.md)                         |
| 役割と決定権                                      | [共通: roles.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/roles.md)                     |
| 持ち主の OK が要る範囲と頼み方                    | [共通: approval.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/approval.md)               |
| PR、コミット、マージの流れ                        | [共通: workflow.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/workflow.md)               |
| 作業する AI の決まり（権限、テスト、止まる条件）  | [共通: agent.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/agent.md)                     |
| 秘密と個人的なこと                                | [共通: secrets.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/secrets.md)                 |
| 部品の取り込み                                    | [共通: supply-chain.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/supply-chain.md)       |
| 品質の共通の決まり                                | [共通: quality.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/quality.md)                 |
| 文書と決定記録の決まり                            | [共通: docs.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/docs.md)                       |
| Next.js の作り                                    | [共通: nextjs.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/nextjs.md)                   |
| お金                                              | [共通: cost.md](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/cost.md)                       |
| AI レビューの指摘を受けたとき                     | [共通: handling-findings.md](https://github.com/silmo-yokohama/ai-review/blob/v1/docs/handling-findings.md)  |
| PR を出す、指摘に返信する、マージする道具         | [共通: 作業する AI の道具](https://github.com/silmo-yokohama/ai-review/blob/v1/README.md#作業する-ai-の道具) |
| 何を作っているか                                  | [docs/specs/overview.md](docs/specs/overview.md)                                                             |
| どう作っているか、全体の構成                      | [docs/design/architecture.md](docs/design/architecture.md)                                                   |
| 今あるタスク。作り始める前に見る                  | GitHub の issue（`タスク` のラベル）                                                                         |
| ゴールと作る順番                                  | [docs/roadmap.md](docs/roadmap.md)                                                                           |
| このリポジトリの進め方（入口、OK の当てはめなど） | [docs/development/workflow.md](docs/development/workflow.md)                                                 |
| このリポジトリの品質の決まり（検査、書き方）      | [docs/development/quality.md](docs/development/quality.md)                                                   |
| このリポジトリだけのレビューの観点                | [.github/ai-review.md](.github/ai-review.md)                                                                 |
| OK が要るファイルと部品、回す担当                 | [.github/ai-review-rules.yml](.github/ai-review-rules.yml)                                                   |
| なぜそう決めたか                                  | [docs/decisions/](docs/decisions/README.md)                                                                  |

文書の一覧は [docs/README.md](docs/README.md) にある。

## 作業の始めに

clone したら、部品を入れて、コミットの前の検査を有効にする。1回だけでよい。検査は `--no-verify` で飛ばさない。

1. `npm ci --ignore-scripts`
2. `git config core.hooksPath .githooks`

## 仕様と設計の探し方

仕様書と設計書の節には、`SCR-works` のような ID がある。

- 変えたい仕様の節を探す: `rg -n '^## [A-Z]{3}-' docs`
- その仕様に関わる設計、コード、テストを全部出す: `rg -n --hidden -g '!.git' 'SCR-works([^a-z0-9-]|$)' .`
- コードから仕様へ戻る: ファイルの先頭の `仕様:` と `設計:` の ID を、上の形で検索する
- 読むのは、出てきた節だけでよい。文書を頭から全部読まない

## いつでも守ること

共通の決まりのうち、特に [変更の進め方](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/workflow.md)、[仕様書と設計書の決まり](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/docs.md#doc-04)、[作業する AI の決まり](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/agent.md)、[秘密](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/secrets.md)、[お金](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/cost.md) を守る。このリポジトリだけのものは次のとおり。

- **公開リポジトリ:** コード、コミット、PR、issue は誰でも読める。[守る約束](docs/specs/overview.md#ovw-promises-守る約束) で出さないと決めたものと、客先の情報を、どこにも書かない
- **作り直しの間:** ブランチは main からではなく `feat/rebuild` から切る。進め方は [作り直しの間の進め方](docs/development/workflow.md#作り直しの間の進め方) にある
- **本番のデータ:** Claude が書いてよい範囲は [環境とサービス](docs/operations/environments.md#claude-が本番のデータに書いてよい範囲) にある。問い合わせは読まない
