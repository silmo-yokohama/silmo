// 設計: DAT-changelog

/** 変わったことの種類。コミットの題の頭に付ける言葉をそのまま使う */
export const CHANGE_KINDS = ['init', 'feat', 'content', 'style', 'fix', 'chore'] as const;

/** 更新履歴の1件 */
export type Change = {
  /** 変わった日。`2026-12-22` の形 */
  date: string;
  kind: (typeof CHANGE_KINDS)[number];
  summary: string;
  /** 関係する、ツリーのファイル */
  file: string;
};

/** コミットのように見せる7桁の番号（FNV-1a）。中身から作るので、同じ1件はいつも同じ番号になる */
export function changeHash({ date, summary }: Change): string {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(date + summary)) {
    hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0').slice(0, 7);
}

export const changeTitle = ({ kind, summary }: Change) => `${kind}: ${summary}`;
