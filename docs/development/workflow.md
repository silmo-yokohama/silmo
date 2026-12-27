# 変更の進め方（silmo）

このリポジトリだけの進め方。ブランチ、コミット、PR、マージの流れは、共通の [変更の進め方](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/workflow.md) に従う。ここには、技術で違うところと、このリポジトリだけの決まりを書く。

## 変更の入口

| 変えるもの                                 | 入口                                                                                                                                                                       | 確かめ方                       |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| サイト、文書、設定                         | `タスク` の issue に計画を書き、PR を出す（共通の [ROLE-10](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/roles.md#role-10)）。PR にラベルは付けなくてよい | 自動の検査と AI のレビュー     |
| 経歴、個人開発、プロフィール、スキル、学習 | microCMS。流れは PRC-career（[flows.md](../specs/flows.md)）                                                                                                               | 入れる前に、持ち主が中身を見る |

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

- **持ち主がすること:** 項目を足す、消す、必須に変える。AI は、足す項目の名前、種類、選択肢を表にして渡す
- **PR に入れるもの:** 設計書の [data.md](../design/data.md) と、データを読むコードとテスト。項目を先に足し、その PR はあとから入れる
- **公開の切り替えまでの間に経歴を足すとき:** 新しい項目と、古い項目の両方に入れる。公開中のサイトは古い項目を、新しいサイトは新しい項目を読むため

## 版とリリースノート

main が変わるたびに、版を1つ上げて、GitHub のリリースノートに記録する。文書だけの PR も、部品の更新の PR も同じ。サイトの更新履歴（[data.md](../design/data.md) の DAT-changelog）は、見る人に影響のある変更だけを載せる。決めたわけは [決定記録 0009](../decisions/development/0009-release-every-merge.md) にある。

版の番号の正本は、Git のタグ（`v2.1.3` の形）。`2.1.3` なら、2 が大きい版、1 が中の版、3 が小さい版。`package.json` に `version` は書かない。

どこを上げるかは、PR の題の頭の種類で決まる。種類は、ブランチの名前と同じもの（共通の [FLOW-03](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/workflow.md#flow-03)）を使う。Dependabot が付ける形に合わせて、`build` と、`chore(deps): …` のように範囲を付けた題も通す。

| 上げる所 | どんなとき                         | PR の題の頭                           |
| -------- | ---------------------------------- | ------------------------------------- |
| 大きい版 | 大規模な修正                       | 種類に `!` を付ける（例: `feat!: …`） |
| 中の版   | 機能や画面の追加                   | `feat: …`                             |
| 小さい版 | 不具合の修正、機能の変更、設定変更 | `fix: …`、`chore: …`、`docs: …`       |

もうある機能を変えるだけなら、`feat` ではなく `fix` にする。経歴や文を足す、直すのは `fix`、部品の更新と道具の追加は `chore`。表にない種類と、形の違う題は、小さい版にする。main に入ったものを、題のまちがいで記録から落とさないため。

### 作業する AI がすること

- **PR の題:** `種類: 変えたこと` の形で、あとで題だけを読んで分かる文にする。マージのメッセージ（共通の [FLOW-10](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/workflow.md#flow-10)）が、そのままリリースノートになる。題の形が違うと、[version.yml](../../.github/workflows/version.yml) の検査で落ちる。main の守りの必須の検査ではないので、マージする AI が合格を確かめる
- **見る人に影響があるとき:** 更新履歴の JSON にも、同じ PR で1件を足す。当たるのは、画面、文、動き、集める情報のどれかを変えるとき。番号は `npm run --silent release next "{PR の題}"` で出たものを書く。サイトの更新履歴の番号は、飛んでよい
- **更新履歴を足した PR をマージする直前:** `git fetch --tags` のあとに同じコマンドをもう一度打ち、番号が変わっていないかを見る。先にほかの PR が入ると、番号がずれるため。変わっていたら、直して push する
- **release にためるとき:** 版を決めるのは、release を main に入れる PR の題。更新履歴は、その PR で1件にまとめる。途中の PR には足さない
- **ワークフローを変える PR を入れる直前:** 前の「Release」の実行が終わっているかを見る。終わる前に入れると、前の公開が権限で断られ、2つの変更が1つの版にまとまる
- **変更を取り消すとき:** 版は前の番号に戻さず、`fix: …を取り消す` の PR で次の番号に上げる。見る人に影響があれば、更新履歴にも、取り消したことを1件足す

### 自動で動くこと

動かすのは [release.yml](../../.github/workflows/release.yml)。main が変わると、最後に出した版のタグから今のコミットまでを読む。次の版のタグを付け、リリースノートを公開する。続けて入ったときは、1つずつ順番に出す。

- **リリースノートの中身:** 入った PR の題と、マージのメッセージの箇条書き。`package.json` の部品の版が変わっていれば、前と後の版も並ぶ。`@名前` が人への呼びかけに、`<` が HTML にならないよう、そのまま読める形にする。手元で見るときは `npm run --silent release note {書き出すファイル}`
- **タグが1つもないとき:** 最初の版は 1.0.0 にする
- **まだ出していない変更があるとき:** 次の版にまとめて載せ、いちばん大きい上げ方に合わせる。前の公開が失敗していても、記録は抜けない
- **もう出した変更:** 実行をやり直しても、もう一度は出さない

### うまくいかないとき

- **公開に失敗した:** GitHub の「Actions」で「Release」の実行を開き、理由を見る。通信の失敗なら、持ち主が「Re-run jobs」を押すか、次の PR が入るのを待つ。スクリプトの間違いなら、AI が直す PR を出す。どちらも、出ていない分は次の版に載る。作業する AI は、別の道でリリースを作らない
- **「更新履歴の番号」で失敗した:** 版とリリースノートは、正しい番号で出ている。AI が、更新履歴の JSON の番号を直す PR を出す。やり直すと合格の印に変わるが、番号は直っていない
- **出したあとに文のまちがいを見つけた:** サイトの更新履歴は PR で直す。リリースノートは、持ち主が GitHub の画面で直す

## 部品の更新

- 更新は Dependabot が週に1回 PR を出す。設定は [dependabot.yml](../../.github/dependabot.yml)。main に入るまでは動かない
- 更新するのは、npm の部品と、GitHub Actions の部品。出てから7日たった版だけにする
- dev-guideline と、その `peerDependencies` にある部品（`textlint` と2つの preset）は、手の PR で一緒に上げる（共通の [DEP-01](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/supply-chain.md#dep-01)）。部品の版は `peerDependencies` に合わせる
- 鍵の混入を見る gitleaks は、Dependabot が版を上げないので、これも手で PR を出す（DEP-01、[APV-04](https://github.com/silmo-yokohama/dev-guideline/blob/v1/rules/approval.md#apv-04)）。公式のリリースの `checksums.txt` を見て、[ci.yml](../../.github/workflows/ci.yml) の版と SHA-256 を一緒に直す
- 部品を手で足すときは、`npm install --before={7日前の日付}` で入れる。下の部品にも、出たばかりの版を入れないため

### 大きい版上げを止めている部品

| 部品          | 止めている版 | 止めている理由                                                                     | 戻す条件                                       |
| ------------- | ------------ | ---------------------------------------------------------------------------------- | ---------------------------------------------- |
| `eslint`      | 10 から      | `eslint-config-next` が使う React の検査の部品が、ESLint 10 に対応していない       | その部品が ESLint 10 に対応したとき            |
| `typescript`  | 6.1 から     | `eslint-config-next` が使う `typescript-eslint` が、6.1 より前にしか対応していない | `typescript-eslint` が新しい版に対応したとき   |
| `@types/node` | 25 から      | 動かす Node.js（[.nvmrc](../../.nvmrc)）が 24 のため                               | `.nvmrc` と Vercel の Node.js の版を上げるとき |
