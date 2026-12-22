/**
 * サイト全体の定数定義
 * プロフィール情報、ナビゲーション、サイト情報を一元管理
 */

/** サイト基本情報 */
export const SITE = {
  name: 'SilMo',
  title: 'SilMo - フリーランスフロントエンドエンジニア',
  description:
    'フリーランスフロントエンドエンジニア SilMo（清水陽平）のポートフォリオサイト。受託開発の実績、個人開発プロジェクト、技術ブログを公開しています。',
  url: 'https://silmo.jp',
  locale: 'ja_JP',
  language: 'ja',
} as const;

/** プロフィール情報 */
export const PROFILE = {
  name: '清水 陽平',
  nameEn: 'Yohei Shimizu',
  handle: 'SilMo',
  role: 'フリーランス フロントエンドエンジニア',
  location: '横浜',
  bio: 'Next.js/Nuxt3を中心としたフロントエンド開発を得意とするフリーランスエンジニア。ユーザー体験を重視した高品質なWebアプリケーションの開発に取り組んでいます。',
  birthday: '1990-02-06',
  career: {
    startYear: 2008,
    freelanceStartYear: 2013,
  },
} as const;

/** 趣味データ（ピクセルアートPNGアイコン付き） */
export const HOBBIES = [
  {
    icon: '/images/hobbies/game.png',
    label: 'ゲーム',
    name: 'GAME',
    description:
      '一人で黙々とRPGするのも、みんなで一緒に狩りに行ったりパーティゲームするのも好き。',
  },
  {
    icon: '/images/hobbies/baseball.png',
    label: '野球',
    name: 'BASEBALL',
    description: '横浜DeNAベイスターズファンですが、プロ野球自体が好き。小中高と野球やってました。',
  },
  {
    icon: '/images/hobbies/basketball.png',
    label: 'バスケ',
    name: 'BASKETBALL',
    description: 'B.LEAGUEを見てます。横浜エクセレンスを応援。スラムダンクだとリョーちん推し。',
  },
  {
    icon: '/images/hobbies/beer.png',
    label: 'お酒',
    name: 'SAKE',
    description: '何でも飲みますが、カクテルが特に好きです。Bar巡りが趣味。',
  },
  {
    icon: '/images/hobbies/cooking.png',
    label: '料理',
    name: 'COOKING',
    description: '最近ハマりはじめました。色んな人のレシピを参考に作ってます。',
  },
] as const;

/** SNSリンク */
export const SOCIAL_LINKS = {
  twitter: {
    url: 'https://x.com/silmo_yokohama',
    label: 'X (Twitter)',
    handle: '@silmo_yokohama',
  },
  github: {
    url: 'https://github.com/silmo-yokohama',
    label: 'GitHub',
    handle: 'silmo-yokohama',
  },
} as const;

/** ナビゲーション定義 */
export const NAV_ITEMS = [
  { href: '/', label: 'ホーム' },
  { href: '/about', label: 'プロフィール' },
  { href: '/career', label: 'キャリア' },
  { href: '/sandbox', label: 'サンドボックス' },
  { href: '/blog', label: 'ブログ' },
  { href: '/contact', label: 'お問い合わせ' },
] as const;

/** フッターに置く文書ページへのリンク */
export const LEGAL_ITEMS = [
  { href: '/privacy', label: 'プライバシーポリシー' },
  { href: '/terms', label: '利用規約' },
] as const;

/** Google Cloud を管理する自分専用アプリ（Google の同意画面のアプリ名と同じにする） */
export const CLOUD_ADMIN_APP = {
  name: 'Claude Duet',
  /** Anthropic の同じ名前のアプリとまちがわれないための断り書き */
  notice: 'Google への登録名が「Claude Duet」です。Anthropic の公式アプリではありません。',
} as const;

/** 技術スキル一覧 */
export const TECH_SKILLS = {
  frontend: {
    label: 'フロントエンド',
    skills: [
      { name: 'React / Next.js', level: 5 },
      { name: 'Vue.js / Nuxt 3', level: 5 },
      { name: 'Tailwind CSS', level: 4 },
      { name: 'HTML / CSS', level: 5 },
      { name: 'TypeScript', level: 5 },
      { name: 'JavaScript', level: 5 },
      { name: 'jQuery', level: 5 },
      { name: 'Astro', level: 2 },
    ],
  },
  backend: {
    label: 'バックエンド',
    skills: [
      { name: 'Node.js', level: 4 },
      { name: 'Go', level: 2 },
      { name: 'PHP / Laravel', level: 3 },
      { name: 'PHP / WordPress', level: 5 },
    ],
  },
  tools: {
    label: 'ツール・その他',
    skills: [
      { name: 'Git / GitHub', level: 5 },
      { name: 'Docker', level: 3 },
      { name: 'Figma', level: 1 },
      { name: 'Vercel', level: 4 },
      { name: 'microCMS', level: 4 },
    ],
  },
} as const;

/** お問い合わせの件名選択肢 */
export { CONTACT_SUBJECTS } from '@/domain/contact';

/** ブログカテゴリ */
export const BLOG_CATEGORIES = [
  { value: 'tech', label: '技術' },
  { value: 'diary', label: '日記' },
  { value: 'review', label: 'レビュー' },
] as const;

/** ISR再検証期間（秒） */
export const REVALIDATE_TIME = {
  short: 3600, // 1時間
  long: 86400, // 24時間
} as const;
