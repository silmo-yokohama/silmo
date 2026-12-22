# SilMo - ポートフォリオサイト

フリーランスフロントエンドエンジニア **SilMo（清水陽平）** のポートフォリオサイトです。

🌐 **https://silmo.jp**

## このサイトについて

フリーランスとして活動する中で、自分の経歴・スキル・制作物を一箇所にまとめて発信するために作ったポートフォリオサイトです。
初めて見た人に「自分が何をできる人間か」を伝えることを目的としています。

技術的には Next.js + TypeScript を採用し、ポートフォリオ自体が技術力のアウトプットにもなるようにしています。コンテンツ管理には microCMS を使い、ブログ記事やキャリア情報をブラウザから更新できる運用にしています。

### テーマ：レトロゲーム × モダン Web

ダークテーマをベースに、RPG のメニュー画面やステータス画面を思わせる UI、ピクセルフォント、CRT スキャンライン風のオーバーレイなど、遊び心のあるデザインに仕上げました。「エンジニアのポートフォリオ」にありがちな無機質さを避けて、見ていて楽しいサイトを目指しています。

## 技術スタック

| カテゴリ | 技術 |
|---------|------|
| フレームワーク | Next.js 16 (App Router) |
| UI | React 19 |
| 言語 | TypeScript 5 |
| スタイリング | Tailwind CSS v4 |
| CMS | microCMS |
| ホスティング | Vercel |
| バリデーション | Zod 4 |
| フォーム | React Hook Form 7 |
| アニメーション | motion |
| アクセス解析 | Google Analytics 4 |

## デザインコンセプト

- **ダークテーマ** × レトロゲーム（16-bit）のピクセルアート美学
- RPG 風 UI 要素（`.rpg-box`, `.rpg-label`, `.rpg-bar` 等）
- ピクセルフォント：見出しに PixelMplus12、英語補助に Press Start 2P
- 本文：Noto Sans JP

## ページ構成

| ページ | パス | 内容 |
|--------|------|------|
| ホーム | `/` | Hero + サンドボックス紹介 + 最新ブログ |
| プロフィール | `/about` | RPG 風ステータス画面・趣味・スキル |
| キャリア | `/career` | 常駐案件タイムライン + 受託制作一覧 |
| サンドボックス | `/sandbox` | 個人開発プロジェクト一覧 |
| ブログ | `/blog` | 技術ブログ記事一覧 |
| お問い合わせ | `/contact` | フォーム（Honeypot + レート制限） |
| プライバシーポリシー | `/privacy` | 集めている情報と使い道 |
| 利用規約 | `/terms` | サイトとアプリを使うときの決まり |

## 開発

### 必要な環境

- Node.js 20+
- npm

### セットアップ

```bash
# 依存インストール
npm install

# 環境変数を設定
cp .env.example .env.local
# .env.local を編集して各値を設定

# 開発サーバー起動
npm run dev
```

### 環境変数

| 変数名 | 説明 |
|--------|------|
| `MICROCMS_SERVICE_DOMAIN` | microCMS サービスドメイン |
| `MICROCMS_API_KEY` | microCMS API キー |
| `NEXT_PUBLIC_GA4_ID` | Google Analytics 4 測定 ID |
| `REVALIDATION_SECRET` | Webhook キャッシュ破棄用シークレット |
| `DRAFT_SECRET` | プレビューモード用シークレット |

### スクリプト

| コマンド | 内容 |
|---------|------|
| `npm run dev` | 開発サーバー起動（Turbopack） |
| `npm run build` | プロダクションビルド |
| `npm run start` | プロダクションサーバー起動 |
| `npm run lint` | ESLint 実行 |
| `npm run format` | Prettier 実行 |
| `npm run test` | テスト実行 |

## ライセンス

このリポジトリのソースコードは個人のポートフォリオサイト用です。コンテンツ・デザインの無断転載はご遠慮ください。
