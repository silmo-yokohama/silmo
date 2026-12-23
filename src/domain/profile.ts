// 仕様: SCR-readme, SCR-skills, SCR-learning
// 設計: DAT-profile

/** スキルの分類。画面とソースには、この順に出す */
export const SKILL_CATEGORIES = ["frontend", "backend", "ai", "tools"] as const;
export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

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

/** 似顔絵の住所 */
export const AVATAR = "/images/avatar.png";

/** スキルを分類ごとにまとめる。分類の中は、渡した順のまま */
export function groupSkills<T extends Pick<Skill, "category">>(
  skills: readonly T[],
): { category: SkillCategory; skills: T[] }[] {
  return SKILL_CATEGORIES.map((category) => ({
    category,
    skills: skills.filter((skill) => skill.category === category),
  })).filter((group) => group.skills.length > 0);
}

/** 日付の新しい順。同じ日付なら、渡した順のまま */
export function sortLearning(items: readonly LearningItem[]): LearningItem[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}
