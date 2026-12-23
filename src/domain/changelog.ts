// 仕様: SCR-readme, PRC-career
// 設計: DAT-changelog

/** 変わったことの種類。使い分けは DAT-changelog の表にある */
export const CHANGE_KINDS = [
  "init",
  "feat",
  "content",
  "style",
  "fix",
  "chore",
] as const;

/** 更新履歴の1件。公開した1つの版を表す */
export type Release = {
  /** 版の番号。`2.0.0` の形 */
  version: string;
  /** 公開した日。`2026-12-22` の形 */
  date: string;
  changes: { kind: (typeof CHANGE_KINDS)[number]; summary: string }[];
};

/** 1つの版の変わったことを、1行ずつの箇条書きにする。サイトの更新履歴とリリースノートで、同じ文を使う */
export function changeLines({ changes }: Release): string[] {
  return changes.map(({ kind, summary }) => `- ${kind}: ${summary}`);
}

/** GitHub のリリースノートの本文 */
export function releaseNote(release: Release): string {
  return `${changeLines(release).join("\n")}\n`;
}
