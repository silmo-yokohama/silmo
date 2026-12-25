// 仕様: SCR-extensions, SCR-projects, SCR-project
// 設計: DAT-sandboxes
import { formatPeriod, type Period } from "./year-month";

export const PROJECT_STATUSES = ["active", "paused", "archived"] as const;

/** 画面に出す、状態の言葉 */
export const STATUS_LABELS: Record<(typeof PROJECT_STATUSES)[number], string> =
  {
    active: "動いている",
    paused: "休んでいる",
    archived: "終わった",
  };

/** 個人開発1件。項目の意味は DAT-sandboxes にある。中身のない項目は `undefined` にする */
export type Project = {
  id: string;
  name: string;
  status: (typeof PROJECT_STATUSES)[number];
  period: Period;
  summary: string;
  stack: string[];
  purpose: string;
  links: { repo: string | undefined; site: string | undefined };
  why: string | undefined;
};

/** 画面に出す期間。終わりの月がなくても、止めているものに「現在」とは出さない */
export function formatProjectPeriod({ period, status }: Project): string {
  return formatPeriod(period, status === "active");
}
