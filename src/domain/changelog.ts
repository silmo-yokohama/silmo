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

/** 更新履歴を、日付ごとにまとめた CHANGELOG.md にする */
export function changelogSource(changes: readonly Change[]): string {
  const dates = [...new Set(changes.map(({ date }) => date))];
  const sections = dates.map((date) => {
    const items = changes.filter((change) => change.date === date);
    return `## ${date}\n\n${items.map(({ kind, summary }) => `- ${kind}: ${summary}`).join('\n')}\n`;
  });
  return ['# CHANGELOG\n', 'このサイトの変わったこと。新しい順。\n', ...sections].join('\n');
}
