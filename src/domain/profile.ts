// 仕様: SCR-readme, SCR-skills, SCR-learning
import type { Origin } from './work';

export type Skill = { name: string; category: string; level: number; comment?: string };

export type LearningItem = {
  date: string;
  topic: string;
  kind: string;
  note?: string;
  link?: string;
};

/** プロフィール。項目の意味は DAT-profile */
export type Profile = {
  handle: string;
  fullName: string;
  title: string;
  bio: string;
  location: string;
  links: { label: string; url: string }[];
  /** フリーランスになった年 */
  freelanceSince: number;
  /** ターミナルのひとこと */
  motd: string[];
  skills: Skill[];
  learning: LearningItem[];
  learningOrigin: Origin;
};
