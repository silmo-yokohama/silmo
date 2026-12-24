// 仕様: SCR-readme, SCR-skills, SCR-learning
// 設計: DAT-profile
import type { YearMonth } from "./year-month";

/** スキルの分類。画面とソースには、この順に出す */
export const SKILL_CATEGORIES = ["frontend", "backend", "ai", "tools"] as const;
export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

/** いちばん高い段階 */
export const MAX_LEVEL = 5;

export type Skill = {
  name: string;
  category: SkillCategory;
  /** 1〜5の段階 */
  level: number;
  comment: string | undefined;
};

export type LearningItem = {
  /** `2026-02-01` の形 */
  date: string;
  topic: string;
  kind: string;
  note: string | undefined;
  link: string | undefined;
};

export type Hobby = {
  name: string;
  /** 絵の住所。`/images/hobbies/game.png` の形 */
  icon: string;
  note: string;
};

/** プロフィール。項目の意味は DAT-profile にある。中身のない項目は `undefined` か空の配列にする */
export type Profile = {
  handle: string;
  fullName: string;
  title: string;
  bio: string;
  aside: string | undefined;
  location: string;
  links: { label: string; url: string }[];
  /** フリーランスになった年 */
  freelanceSince: number;
  /** ターミナルのひとこと */
  motd: string[];
  hobbies: Hobby[];
  skills: Skill[];
  learning: LearningItem[];
};

/**
 * フリーランスになった年からの年数
 * @param now 今月
 */
export const countFreelanceYears = (
  { freelanceSince }: Pick<Profile, "freelanceSince">,
  now: YearMonth,
) => Number(now.slice(0, 4)) - freelanceSince;

/** 似顔絵の住所 */
export const AVATAR = "/images/avatar.png";

/** 分類1つ分のスキル */
export type SkillGroup<T> = { category: SkillCategory; skills: T[] };

/** スキルを分類ごとにまとめる。分類の中は、渡した順のまま */
export function groupSkills<T extends Pick<Skill, "category">>(
  skills: readonly T[],
): SkillGroup<T>[] {
  return SKILL_CATEGORIES.map((category) => ({
    category,
    skills: skills.filter((skill) => skill.category === category),
  })).filter((group) => group.skills.length > 0);
}

/** 学習の記録が1件でもあるか。なければ、ページごと出さない */
export const hasLearning = ({ learning }: Pick<Profile, "learning">) =>
  learning.length > 0;

/** 日付の新しい順。同じ日付なら、渡した順のまま */
export function sortLearning(items: readonly LearningItem[]): LearningItem[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}
