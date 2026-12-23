// 仕様: SCR-works, SCR-work, SCR-projects
// 設計: DAT-careers
import { type Period, toMonthIndex } from "./year-month";

/** 使った技術の分け方。画面とソースには、この順に出す */
export const STACK_KINDS = ["frontend", "backend", "infra", "tools"] as const;

/** 業務経歴1件。項目の意味は DAT-careers にある。中身のない項目は `undefined` か空の配列にする */
export type Work = {
  id: string;
  title: string;
  period: Period;
  role: string;
  summary: string;
  stack: Record<(typeof STACK_KINDS)[number], string[]>;
  client: string | undefined;
  industry: string | undefined;
  contract: string | undefined;
  phases: string[];
  teamSize: string | undefined;
  story: Record<(typeof STORY_PARTS)[number], string | undefined>;
  aside: string | undefined;
};

/** 困りごと、したこと、結果 */
export const STORY_PARTS = ["problem", "action", "result"] as const;

/** 始まりの新しい順。始まりが同じなら、進行中か、終わりの遅いほうを先にする */
export function sortWorks(works: readonly Work[]): Work[] {
  const start = ({ period }: Work) => toMonthIndex(period.start);
  const end = ({ period }: Work) =>
    period.end ? toMonthIndex(period.end) : Number.MAX_SAFE_INTEGER;
  return [...works].sort((a, b) => start(b) - start(a) || end(b) - end(a));
}

/** 使った技術の名前を、分け方の順に並べる。2つの分け方に入っているものは、1回だけにする */
export const stackNames = ({ stack }: Work): string[] => [
  ...new Set(STACK_KINDS.flatMap((kind) => stack[kind])),
];

/** 一覧の2件目からは、技術をここまで出す */
const LISTED_STACK_MAX = 4;

/**
 * 一覧に出す技術。先頭の1件だけ、全部を出す。個人開発の一覧も同じ
 * @param index 一覧の中の番号。0から
 */
export const listedStack = (names: readonly string[], index: number) =>
  index === 0 ? names : names.slice(0, LISTED_STACK_MAX);
