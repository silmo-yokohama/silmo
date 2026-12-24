"use client";
// 仕様: SCR-common
// 設計: ARC-pages
import { useState, useSyncExternalStore } from "react";

import { WIDE_QUERY } from "@/components/ui/wide-screen";

/** サイトを開いたときに PC の幅だったか。あとで幅が変わっても、開け閉めを変えないように、1回だけ見る */
let startedWide: boolean | undefined;
export const startsOpen = () =>
  (startedWide ??= window.matchMedia(WIDE_QUERY).matches);

const neverChanges = () => () => {};

/**
 * ターミナルを出しているか。PC では出して、スマホでは隠して始める。
 * サーバーは画面の幅を知らないので、JavaScript が動き出すまでは `undefined`（決まっていない）にする
 */
export function useTerminalOpen() {
  const initial = useSyncExternalStore<boolean | undefined>(
    neverChanges,
    startsOpen,
    () => undefined,
  );
  /** 開け閉めした結果。まだなら `undefined` */
  const [chosen, setOpen] = useState<boolean>();
  return {
    open: chosen ?? initial,
    setOpen,
    /** 隠して始めたか。隠れているのがふつうなので、ターミナルに出るものを、ほかの所でも伝えるか、出して見せる */
    startedHidden: initial === false,
  };
}
