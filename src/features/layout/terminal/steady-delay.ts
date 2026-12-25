// 仕様: SCR-common

/** これより短い待ちでは出さない（ミリ秒） */
const SHOW_AFTER = 100;
/** 出したら、これだけは見せる（ミリ秒）。一瞬で消えて、ちらつかないようにする */
const SHOW_AT_LEAST = 300;

/**
 * スピナーを出すか消すまで、あと何ミリ秒待つか
 * @param waiting データを待っているか
 * @param since スピナーを出した時刻。出していなければ `null`
 */
export function steadyDelay(
  waiting: boolean,
  since: number | null,
  now: number,
): number {
  if (since === null) return waiting ? SHOW_AFTER : 0;
  return waiting ? 0 : Math.max(0, since + SHOW_AT_LEAST - now);
}
