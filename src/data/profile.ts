// 設計: DAT-profile
import type { Profile, Skill } from '@/domain/profile';
import { HOBBIES, PROFILE, SOCIAL_LINKS, TECH_SKILLS } from '@/lib/constants';

import { SAMPLE_LEARNING } from './samples';

/** 定数の「A / B」を、業務経歴の技術名とつながる1つずつの名前に分ける */
const SKILL_NAMES: Record<string, string[]> = {
  'React / Next.js': ['React', 'Next.js'],
  'Vue.js / Nuxt 3': ['Vue.js', 'Nuxt'],
  'PHP / Laravel': ['Laravel'],
  'PHP / WordPress': ['WordPress'],
};

/** AI のスキル。今のサイトには出さないので、定数には足さずにここに置く */
const AI_SKILLS: Skill[] = [
  { name: 'Claude Code', category: 'ai', level: 4 },
  {
    name: 'AIコードレビュー',
    category: 'ai',
    level: 4,
    comment: 'PRを自動で見る仕組みを作り、自分のリポジトリで動かしています',
  },
  { name: 'MCP', category: 'ai', level: 3 },
];

/** 分類の並び */
const CATEGORIES = ['frontend', 'backend', 'ai', 'tools'];

function toSkills(): Skill[] {
  const skills = Object.entries(TECH_SKILLS).flatMap(([category, { skills }]) =>
    skills.flatMap(({ name, level }) =>
      (SKILL_NAMES[name] ?? [name]).map((skill) => ({ name: skill, category, level })),
    ),
  );
  return [...skills, ...AI_SKILLS].sort(
    (a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category),
  );
}

/** ターミナルのひとこと。microCMS に profile の API ができたら、そちらに移す */
const MOTD = [
  '動いているコードには触るな。と言いながら今日も触る。',
  '「ちょっと直すだけ」は、だいたいちょっとじゃない。',
  'テストが一発で通ったら、まずテストを疑え。',
  '金曜の夕方にデプロイしない。絶対に。',
  '命名に迷ったら、5分後の自分に聞け。たぶん迷ってる。',
];

/**
 * プロフィール。microCMS に profile の API ができるまでは、公開中のサイトの定数から組み立てる。
 * 学習の記録はまだないので、架空の見本を出す
 */
export async function getProfile(): Promise<Profile> {
  return {
    handle: PROFILE.handle,
    fullName: PROFILE.name,
    // 今のサイトの肩書きには、間に空白がある。画面の文の書き方（SCR-common）に合わせて詰める
    title: PROFILE.role.replace(' ', ''),
    bio: PROFILE.bio,
    aside: '仕事と趣味に生きてます。愛猫（きなこ）に貢ぐため、一生懸命働いてます。',
    avatar: '/images/avatar.png',
    location: PROFILE.location,
    links: [
      { label: 'GitHub', url: SOCIAL_LINKS.github.url },
      { label: 'X', url: SOCIAL_LINKS.twitter.url },
    ],
    freelanceSince: PROFILE.career.freelanceStartYear,
    motd: MOTD,
    skills: toSkills(),
    hobbies: HOBBIES.map(({ label, icon, description }) => ({
      name: label,
      icon,
      note: description,
    })),
    learning: SAMPLE_LEARNING,
    learningOrigin: 'sample',
  };
}
