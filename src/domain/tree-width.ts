// 仕様: SCR-common

/** ツリーの幅（px）。一番狭くしても README.md の名前が切れず、一番広くしても本文が残る幅 */
export const TREE_WIDTH = { initial: 260, min: 160, max: 480 };

/** 動かした先の幅を、決まりの範囲に収める。`screen` は画面の幅 */
export function limitTreeWidth(width: number, screen: number): number {
  const max = Math.min(TREE_WIDTH.max, screen / 2);
  return Math.round(Math.max(TREE_WIDTH.min, Math.min(max, width)));
}
