// 設計: DAT-profile
import type { Hobby, Profile, Skill } from '@/domain/profile';
import { SOCIAL } from '@/domain/site';

import { SAMPLE_LEARNING } from './samples';

/** スキル。画面には、この並びのまま分類ごとに出す。AI の分類の段階は仮（docs/roadmap.md の未決） */
const SKILLS: Skill[] = [
  { name: 'React', category: 'frontend', level: 5 },
  { name: 'Next.js', category: 'frontend', level: 5 },
  { name: 'Vue.js', category: 'frontend', level: 5 },
  { name: 'Nuxt', category: 'frontend', level: 5 },
  { name: 'Tailwind CSS', category: 'frontend', level: 4 },
  { name: 'HTML / CSS', category: 'frontend', level: 5 },
  { name: 'TypeScript', category: 'frontend', level: 5 },
  { name: 'JavaScript', category: 'frontend', level: 5 },
  { name: 'jQuery', category: 'frontend', level: 5 },
  { name: 'Astro', category: 'frontend', level: 2 },
  { name: 'Node.js', category: 'backend', level: 4 },
  { name: 'Go', category: 'backend', level: 2 },
  { name: 'Laravel', category: 'backend', level: 3 },
  { name: 'WordPress', category: 'backend', level: 5 },
  { name: 'Claude Code', category: 'ai', level: 4 },
  {
    name: 'AIコードレビュー',
    category: 'ai',
    level: 4,
    comment: 'PRを自動で見る仕組みを作り、自分のリポジトリで動かしています',
  },
  { name: 'MCP', category: 'ai', level: 3 },
  { name: 'Git / GitHub', category: 'tools', level: 5 },
  { name: 'Docker', category: 'tools', level: 3 },
  { name: 'Figma', category: 'tools', level: 1 },
  { name: 'Vercel', category: 'tools', level: 4 },
  { name: 'microCMS', category: 'tools', level: 4 },
];

const HOBBIES: Hobby[] = [
  {
    name: 'ゲーム',
    icon: '/images/hobbies/game.png',
    note: '一人で黙々とRPGするのも、みんなで一緒に狩りに行ったりパーティゲームするのも好き。',
  },
  {
    name: '野球',
    icon: '/images/hobbies/baseball.png',
    note: '横浜DeNAベイスターズファンですが、プロ野球自体が好き。小中高と野球やってました。',
  },
  {
    name: 'バスケ',
    icon: '/images/hobbies/basketball.png',
    note: 'B.LEAGUEを見てます。横浜エクセレンスを応援。スラムダンクだとリョーちん推し。',
  },
  {
    name: 'お酒',
    icon: '/images/hobbies/beer.png',
    note: '何でも飲みますが、カクテルが特に好きです。Bar巡りが趣味。',
  },
  {
    name: '料理',
    icon: '/images/hobbies/cooking.png',
    note: '最近ハマりはじめました。色んな人のレシピを参考に作ってます。',
  },
];

/** ターミナルのひとこと */
const MOTD = [
  '動いているコードには触るな。と言いながら今日も触る。',
  '「ちょっと直すだけ」は、だいたいちょっとじゃない。',
  'テストが一発で通ったら、まずテストを疑え。',
  '金曜の夕方にデプロイしない。絶対に。',
  '命名に迷ったら、5分後の自分に聞け。たぶん迷ってる。',
];

/**
 * プロフィール。microCMS に profile の API ができるまで、ここに置く。
 * 学習の記録はまだないので、架空の見本を出す
 */
export async function getProfile(): Promise<Profile> {
  return {
    handle: 'SilMo',
    fullName: '清水 陽平',
    title: 'フリーランスフロントエンドエンジニア',
    bio: 'Next.js/Nuxt3を中心としたフロントエンド開発を得意とするフリーランスエンジニア。ユーザー体験を重視した高品質なWebアプリケーションの開発に取り組んでいます。',
    aside: '仕事と趣味に生きてます。愛猫（きなこ）に貢ぐため、一生懸命働いてます。',
    avatar: '/images/avatar.png',
    location: '横浜',
    links: [
      { label: 'GitHub', url: SOCIAL.github },
      { label: 'X', url: SOCIAL.x.url },
    ],
    freelanceSince: 2013,
    motd: MOTD,
    skills: SKILLS,
    hobbies: HOBBIES,
    learning: SAMPLE_LEARNING,
    learningOrigin: 'sample',
  };
}
