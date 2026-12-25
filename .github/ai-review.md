# AI レビューへの案内（silmo）

AI レビューのまとめ役が、共通の手順のあとに読むファイル。このリポジトリだけの前提と観点を書く。共通の手順と全体の流れは [silmo-yokohama/ai-review](https://github.com/silmo-yokohama/ai-review) にある。

## 先に読む文書

1. レビューの前提。当てはまる指摘かどうかは、ここを基準に判断する
   - [全体の仕様](../docs/specs/overview.md): 使う人、やらないこと、守る約束、品質の目標
   - [コードの作り](../docs/design/architecture.md): 技術、層の分け方、守りの作り
   - [環境とサービス](../docs/operations/environments.md): 使っているサービス、鍵の置き場所、無料の枠
2. [AGENTS.md](../AGENTS.md)
3. [品質の決まり](../docs/development/quality.md) と [変更の進め方](../docs/development/workflow.md)。持ち主の OK が要る変更の当てはめは、ファイルの場所や部品の版で決まるものが [担当と OK の一覧](ai-review-rules.yml) にある。それで決まらないものは、変更の進め方の [OK が要る変更の当てはめ](../docs/development/workflow.md#ok-が要る変更の当てはめ) にある
4. 作り直しのタスクの PR なら、[作る順番と未決のこと](../docs/roadmap.md) の、そのタスクの受け入れ条件

## 担当を回すとき

[担当と OK の一覧](ai-review-rules.yml) の `reviewers` が正本。

## このリポジトリだけの観点

まとめ役が自分で見る。

- 公開リポジトリなので、次のものがコード、文書、画像、コミットのメッセージ、PR の本文にあれば、警告以上にする
  - 鍵、個人のメールアドレス、電話番号、住所
  - [守る約束](../docs/specs/overview.md#ovw-promises-守る約束) で出さないと決めたもの
  - 掲載の許可のない社名とサービス名、客先の画面や資料
  - 経歴データの書き出し
- 見つけたものを、レビューの本文に書き写さない。ファイルと行だけを書く
- 仕様書と設計書に、過去の仕様や作りが残っている、は警告
- CSP で認める外のサイトが、[守りの作り](../docs/design/architecture.md#arc-guards-守りの作り) に書いたものより多い、は警告以上
- 文字を打つ欄に、打った文字を解析へ送らない印がない、は警告以上
- microCMS の文を HTML として差し込んでいる、は警告以上
- `feat/rebuild` 宛の PR では、ブランチを main から切っていないことを指摘しない。理由は [決定記録 0005](../docs/decisions/development/0005-integration-branch.md) にある

## 手で流す再レビューを置かないとき

このリポジトリは、手で流す再レビュー（`workflow_dispatch`）を置いていない。指摘に理由を返しただけで push する直しがないときは、同じコミットのレビューをやり直せない。そのときは、作業する AI はそこで止まり、残った指摘と返した理由を持ち主に伝える。空のコミットや中身のない push でレビューを動かさない。

## 検査のコマンド

なし。検査は CI が全部回すので、結果は PR の check run で見る。
