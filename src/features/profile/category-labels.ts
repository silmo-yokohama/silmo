// 仕様: SCR-skills, SCR-readme
import type { SkillCategory } from "@/domain/profile";

/** 画面に出す、スキルの分類の言葉 */
export const CATEGORY_LABELS: Record<SkillCategory, string> = {
  frontend: "フロントエンド",
  backend: "バックエンド",
  ai: "AI",
  tools: "ツール",
};
