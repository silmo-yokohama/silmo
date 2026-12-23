// 仕様: SCR-project, SCR-projects
import type { Project } from "@/domain/project";

/** 画面に出す、状態の言葉 */
export const STATUS_LABELS: Record<Project["status"], string> = {
  active: "動いている",
  paused: "休んでいる",
  archived: "終わった",
};
