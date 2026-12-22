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

/** 趣味。`icon` は `public/` の中の画像 */
export type Hobby = { name: string; icon: string; note: string };

/** プロフィール。項目の意味は DAT-profile */
export type Profile = {
  handle: string;
  fullName: string;
  title: string;
  bio: string;
  /** 人柄が分かる一言。紹介文の次に出す */
  aside: string;
  /** 似顔絵。`public/` の中の画像 */
  avatar: string;
  location: string;
  links: { label: string; url: string }[];
  /** フリーランスになった年 */
  freelanceSince: number;
  /** ターミナルのひとこと */
  motd: string[];
  skills: Skill[];
  hobbies: Hobby[];
  learning: LearningItem[];
  learningOrigin: Origin;
};
