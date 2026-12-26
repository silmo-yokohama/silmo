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

版の番号の正本は `package.json` の `version`。`2.1.3` なら、2 が大きい版、1 が中の版、3 が小さい版。

| 上げる所 | どんなとき                                               |
| -------- | -------------------------------------------------------- |
| 大きい版 | 作り直したとき                                           |
| 中の版   | 画面や機能を足したとき                                   |
| 小さい版 | 経歴や文を足した、直したとき。見た目や不具合を直したとき |

- **上げる人とところ:** サイトの見え方か動きを変える PR の中で、作業する AI が上げる。更新履歴の JSON（[data.md](../design/data.md) の DAT-changelog）にも、同じ PR で同じ番号の1件を足す
- **上げないとき:** 部品の更新だけ、テストや文書だけの PR。部品の更新は、次に版を上げるときの更新履歴に、まとめて1行で書く
- **タグとリリースノート:** 版を上げた PR が main に入ると、[release.yml](../../.github/workflows/release.yml) が、その版のリリースノートを GitHub で公開する。`v2.1.3` の形のタグも、同じコミットに付く。本文は更新履歴の JSON から作る。手元で見るときは `npm run --silent release-note 2.1.3`。自動にした理由は [決定記録 0006](../decisions/development/0006-auto-release.md) にある
- **持ち主が文を見るとき:** マージの前。公開の前に下書きを見る段はない。更新履歴の文はサイトにも出るので、APV-01 の OK で兼ねる
- **変更を取り消すとき:** 版は前の番号に戻さず、次の番号に上げる。更新履歴にも、取り消したことを1件足す
- **自動の公開に失敗したとき:** GitHub の「Actions」で「Release」の実行を開き、理由を見る。作業する AI は、別の道でリリースを作らない
  - 版が下がった、版の番号の形が違う、更新履歴にその版がない: わざと止めている。手で公開しない。AI が、これまでのどの版よりも大きい次の番号に上げ、その版の更新履歴を足す PR を出す。止まった版の中身は、新しい版の1件にまとめる。版を上げない PR では、公開が動かない
  - 通信の失敗: 持ち主が「Re-run jobs」を押す
  - それ以外で、版が正しく上がっている: 持ち主が GitHub の画面でリリースを作る。本文には `npm run --silent release-note 2.1.3` の出力をそのまま貼る
- **出したあとに文のまちがいを見つけたとき:** 更新履歴の JSON を PR で直し、持ち主が GitHub のリリースノートも同じ文にする
- **作り直しの間:** 版は 2.0.0 のまま上げない。更新履歴の 2.0.0 の中身は、公開の前にまとめて書く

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
