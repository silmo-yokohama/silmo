# 決定記録

このサイトで、なぜそう決めたかを、1つの決定につき1つのファイルで残す。書く基準と書き方は、共通の [文書と決定記録の決まり](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/docs.md#doc-10) にある。

共通の決まりの決定は [dev-guideline](https://github.com/silmo-yokohama/dev-guideline/blob/main/docs/decisions/README.md) に、AI レビューの決定は [ai-review](https://github.com/silmo-yokohama/ai-review/blob/main/docs/decisions/README.md) に書く。ここには、このリポジトリだけの決定を書く。今どうなっているかは「今の形」の文書を読む。

## 一覧

### app（サイトの作り）

| 番号                                       | 題                                                             | 状態                   | 今の形                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------- |
| [0001](app/0001-contact-bot-check.md)      | 問い合わせの自動送信は、Vercel の BotID の無料の段階で見分ける | 決定                   | [ARC-guards](../design/architecture.md)                                                  |
| [0002](app/0002-analytics-and-uptime.md)   | アクセス解析は Vercel、死活監視は UptimeRobot を使う           | 一部変更（0003、0007） | [environments.md](../operations/environments.md)                                         |
| [0003](app/0003-clarity.md)                | 画面の使われ方は、Microsoft Clarity で見る                     | 決定                   | [ARC-guards](../design/architecture.md)、SCR-legal                                       |
| [0004](app/0004-rebuild-from-scratch.md)   | 前のサイトのコードを残さず、作り直す                           | 決定                   | [architecture.md](../design/architecture.md)、[引き継ぐもの](../roadmap.md#引き継ぐもの) |
| [0007](app/0007-uptime-by-actions.md)      | 死活監視は、GitHub Actions で行う                              | 置き換え（0008）       | [environments.md](../operations/environments.md#死活監視の設定)                          |
| [0008](app/0008-uptime-by-google-cloud.md) | 死活監視は、Google Cloud で行う                                | 決定                   | [environments.md](../operations/environments.md#自動で動くもの)                          |

### development（進め方）

| 番号                                              | 題                                                        | 状態             | 今の形                                                                                      |
| ------------------------------------------------- | --------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------- |
| [0005](development/0005-integration-branch.md)    | 作り直しの間は、`feat/rebuild` にためてから main に入れる | 決定             | 公開の切り替えで終わった。今は [workflow.md](../development/workflow.md#ブランチとデプロイ) |
| [0006](development/0006-auto-release.md)          | 版を上げたら、タグとリリースノートを自動で公開する        | 一部変更（0009） | [workflow.md](../development/workflow.md#版とリリースノート)                                |
| [0009](development/0009-release-every-merge.md)   | main が変わるたびに、版を上げてリリースノートを出す       | 一部変更（0010） | [workflow.md](../development/workflow.md#版とリリースノート)                                |
| [0010](development/0010-shared-release-action.md) | 版とリリースノートを共通の部品で出す                      | 一部変更（0011） | [workflow.md](../development/workflow.md#版とリリースノート)                                |
| [0011](development/0011-clean-merged-branches.md) | マージしたブランチを、すぐに自動で消す                    | 決定             | [workflow.md](../development/workflow.md#使い終わったブランチ)                              |
