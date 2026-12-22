// 設計: DAT-changelog

/** 変わったことの種類。コミットの題の頭に付ける言葉をそのまま使う */
export const CHANGE_KINDS = ['init', 'feat', 'content', 'style', 'fix', 'chore'] as const;

/** 更新履歴の1件 */
export type Change = {
  /** 変わった日。`2026-12-22` の形 */
  date: string;
  kind: (typeof CHANGE_KINDS)[number];
  summary: string;
};

/** 日付ごとにまとめる。並びは、渡したまま */
export function groupByDate(changes: readonly Change[]): [string, Change[]][] {
  const groups = new Map<string, Change[]>();
  for (const change of changes)
    groups.set(change.date, [...(groups.get(change.date) ?? []), change]);
  return [...groups];
}
