# silmo

フリーランスのフロントエンドエンジニアの経歴を、コードエディタ風の画面で見せるサイト [silmo.jp](https://silmo.jp) のリポジトリ。

今は、`feat/rebuild` ブランチで作り直している途中。公開中のサイトは、main ブランチにある。何がどこまでできているかは [docs/roadmap.md](docs/roadmap.md) にある。

## できること

作り直しが終わると、次のことができる。

- エディタでファイルを開くように、経歴、個人開発、スキル、学習の記録を読む
- 下のターミナルにコマンドを打って、同じファイルを開く
- 配色、文字の大きさ、インデントを、好みに変える
- フォームから問い合わせを送る

## 動かし方

Node.js 24 が要る（版は [.nvmrc](.nvmrc)）。

1. `npm ci --ignore-scripts`
2. `npm run dev`
3. `http://localhost:3000` を開く。作り直しの途中なので、画面はまだなく、見つからないページが出る

使う環境変数の名前は [鍵と変数の置き場所](docs/operations/environments.md#鍵と変数の置き場所) にある。手元では `.env.local` に書く。

## 検査

`npm run check`

## 作り方と判断の理由

- 前のサイトのコードを残さず、仕様書と設計書を先に書いてから作り直している（[決定記録 0004](docs/decisions/app/0004-rebuild-from-scratch.md)）
- コードの多くは AI が書く。何を守って書くかを [共通の決まり](https://github.com/silmo-yokohama/dev-guideline/blob/v1/README.md) に置き、守れているかを自動の検査で確かめる
- ほかの判断の理由は、[決定記録](docs/decisions/README.md) に1つずつ残している

## 文書

- 何を作っているか: [docs/specs/overview.md](docs/specs/overview.md)
- どう作っているか: [docs/design/architecture.md](docs/design/architecture.md)
- 文書の一覧: [docs/README.md](docs/README.md)
