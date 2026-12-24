// 仕様: SCR-common

/** 左の列の幅（px）。一番狭くしても README.md の名前が切れず、一番広くしても本文が残る幅 */
export const SIDE_WIDTH = { initial: 300, min: 160, max: 480 };
/** 左の列の幅の上限を、画面の幅のどれだけにするか */
export const SIDE_SHARE = 0.5;

/** 動かした先の幅を、決まりの範囲に収める。`screen` は画面の幅 */
export function limitSideWidth(width: number, screen: number): number {
  const max = Math.min(SIDE_WIDTH.max, screen * SIDE_SHARE);
  return Math.round(Math.max(SIDE_WIDTH.min, Math.min(max, width)));
}
