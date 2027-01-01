# 変更の進め方（silmo）

このリポジトリだけの進め方。ブランチ、コミット、PR、マージの流れは、共通の [変更の進め方](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/workflow.md) に従う。ここには、技術で違うところと、このリポジトリだけの決まりを書く。

## 変更の入口

| 変えるもの                                 | 入口                                                                                                                                                                       | 確かめ方                         |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| サイト、文書、リポジトリの設定             | プランニングするかを聞いてから（共通の [ROLE-10](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/roles.md#role-10)）、PR を出す。PR にラベルは付けなくてよい | 自動の検査と AI のレビュー       |
| 経歴、個人開発、プロフィール、スキル、学習 | microCMS。流れは PRC-career（[flows.md](../specs/flows.md)）                                                                                                               | 入れる前に、持ち主が中身を見る   |
| サービスの設定（microCMS の項目など）      | [サービスの設定を変えるとき](../operations/environments.md#サービスの設定を変えるとき)                                                                                     | 変える前に、持ち主の OK をもらう |

AI レビューの指摘に理由を返しただけで、push する直しがないときは、[手で流す再レビューを置かないとき](../../.github/ai-review.md#手で流す再レビューを置かないとき) のとおりに止まる。

## ブランチとデプロイ

どの変更を main へ直接出し、どれを release にためるかは、共通の [FLOW-14](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/workflow.md#flow-14) に従う。push で Vercel のデプロイが動くのは、main（本番）と `release/*`（プレビュー）だけ（共通の [FLOW-15](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/workflow.md#flow-15)）。設定は [vercel.json](../../vercel.json) にある。

- **release の名前:** `release/v3` のように、`/` は1つだけにする。`release/v3/menu` のように2つあると、デプロイが動かない
- **画面を見せるとき:** ほかのブランチの PR にはプレビューが出ない。release のプレビューか、前と後の画面の写真を見せる（共通の [APV-01](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/approval.md#apv-01)）

## OK が要る変更の当てはめ

共通の [OK が要る変更](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/approval.md#ok-required) が、このリポジトリでどれに当たるか。読み方は共通の [各リポジトリが書くこと](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/approval.md#apv-13) のとおり（足すものだけで、ゆるめられない）。

ファイルの場所や部品の版で決まるもの（画面を描く部品、依存の定義と lock、取り込みの設定、アプリの設定、守りが書いてある文書など）は、[担当と OK の一覧](../../.github/ai-review-rules.yml) が正本。AI レビューはこの一覧で判定する。ここには、それで決まらないものだけを書く。

- **ファイルの場所で決まらない当てはめ:**
  - APV-01: 見る人の目に触れる文を変える。共有したときの画像と `humans.txt` も含む
  - APV-02: データベースはない。microCMS の API と項目を足す、変える、消すことを、これに当てる
- **このリポジトリだけで足す項目:** なし

## データの形を変えるとき

microCMS の項目を変える順番は、設計書の [形を変えるとき](../design/data.md#形を変えるとき) が正本。試す用の別の環境がなく、公開中のサイトが同じデータを読むので、その順番を守る。加えて、次のとおりにする。

- **項目を足す、消す、必須に変える操作:** [サービスの設定を変えるとき](../operations/environments.md#サービスの設定を変えるとき) のとおりに、持ち主の OK をもらってから Claude がする。足すときは、先に表を見せる。表には、項目の名前、種類、選択肢を書く
- **PR に入れるもの:** 設計書の [data.md](../design/data.md) と、データを読むコードとテスト。項目を先に足し、その PR はあとから入れる

## 版とリリースノート

共通の [FLOW-16](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/workflow.md#flow-16) を始めた。main が変わるたびに、[release.yml](../../.github/workflows/release.yml) が版を1つ上げ、タグとリリースノートを公開する。文書だけの PR も、部品の更新の PR も同じ。

版の決め方、リリースノートの形、うまくいかないときの直し方は、共通の [版とリリースノートを自動で出す部品](https://github.com/silmo-yokohama/dev-guideline/blob/v1/release/README.md) にある。ここには、このリポジトリのことだけを書く。決めたわけは [決定記録 0009](../decisions/development/0009-release-every-merge.md) と [0010](../decisions/development/0010-shared-release-action.md) にある。

- **番号の正本:** Git のタグ（`v2.1.3` の形）。`package.json` に `version` は書かない
- **PR の題:** `種類: 変えたこと` の形にする。そのままリリースノートになるので、あとで題だけを読んで分かる文にする。形が違うと [version.yml](../../.github/workflows/version.yml) の検査で落ちる。main の守りの必須の検査ではないので、マージする AI が合格を確かめる
- **種類の選び方:** もうある機能を変えるだけなら、`feat` ではなく `fix` にする。経歴や文を足す、直すのは `fix`、部品の更新と道具の追加は `chore`
- **更新履歴:** `src/data/changelog.json`（[data.md](../design/data.md) の DAT-changelog）。見る人に影響のある変更だけを、その変更の PR で1件足す（共通の [FLOW-17](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/workflow.md#flow-17)）。release にためるときと、番号の見直し方は、共通の [更新履歴の画面があるサイト](https://github.com/silmo-yokohama/dev-guideline/blob/v1/release/README.md#更新履歴の画面があるサイト) のとおり
- **手元で見るとき:** 次に出る番号は `npm run --silent release next "{PR の題}"` で見る。リリースノートの本文は `npm run --silent release note {書き出すファイル}` で書き出す。動くのは共通の `site-version`
- **部品のまちがいで公開に失敗したとき:** ここでは直さず、dev-guideline で直してもらい、[部品の更新](#部品の更新) のとおりに版を上げる
- **main に入ったあとの「Release」が、更新履歴の番号のずれで失敗したとき:** やり直すと合格の印に変わるが、番号は直っていない

## 使い終わったブランチ

PR をマージすると、[branches.yml](../../.github/workflows/branches.yml) がそのブランチを消す。消すものと戻し方は、共通の [使い終わったブランチを消す部品](https://github.com/silmo-yokohama/dev-guideline/blob/v1/branches/README.md) にある。

- **残すブランチ:** なし

## 部品の更新

- 更新は Dependabot が週に1回 PR を出す。設定は [dependabot.yml](../../.github/dependabot.yml)
- 更新するのは、npm の部品と、GitHub Actions の部品。出てから7日たった版だけにする
- Dependabot が自分で push し直した PR は、AI レビューが動かない（共通の [FLOW-12](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/workflow.md#flow-12)）。このリポジトリはラベルを使わないので、マージの前に PR を下書きに変え、すぐに下書きを外してレビューを動かす。それまでは、判定の印のワークフローが動いていれば印が「待ち」になり、main へ入れられない
- dev-guideline と、その `peerDependencies` にある部品（`textlint` と2つの preset）は、手の PR で一緒に上げる（共通の [DEP-01](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/supply-chain.md#dep-01)）。部品の版は `peerDependencies` に合わせる
- 版とリリースノートの部品（[release.yml](../../.github/workflows/release.yml) と [version.yml](../../.github/workflows/version.yml) が呼ぶもの）と、ブランチを消す部品（[branches.yml](../../.github/workflows/branches.yml) が呼ぶもの）も、dev-guideline の中にある。Dependabot では上げず、npm の部品と同じ PR で、4か所を同じ SHA にする
- 鍵の混入を見る gitleaks は、Dependabot が版を上げないので、これも手で PR を出す（DEP-01、[APV-04](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/approval.md#apv-04)）。公式のリリースの `checksums.txt` を見て、[ci.yml](../../.github/workflows/ci.yml) の版と SHA-256 を一緒に直す
- 部品を手で足すときは、`npm install --before={7日前の日付}` で入れる。下の部品にも、出たばかりの版を入れないため

### 大きい版上げを止めている部品

| 部品          | 止めている版 | 止めている理由                                                                     | 戻す条件                                       |
| ------------- | ------------ | ---------------------------------------------------------------------------------- | ---------------------------------------------- |
| `eslint`      | 10 から      | `eslint-config-next` が使う React の検査の部品が、ESLint 10 に対応していない       | その部品が ESLint 10 に対応したとき            |
| `typescript`  | 6.1 から     | `eslint-config-next` が使う `typescript-eslint` が、6.1 より前にしか対応していない | `typescript-eslint` が新しい版に対応したとき   |
| `@types/node` | 25 から      | 動かす Node.js（[.nvmrc](../../.nvmrc)）が 24 のため                               | `.nvmrc` と Vercel の Node.js の版を上げるとき |
