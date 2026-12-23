"use client";
// 仕様: SCR-common, SCR-terminal
import {
  type FocusEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
} from "react";

import { isTouch } from "./is-touch";

/**
 * フォーカスのある部品が消えたら、`target` へ移す（「起動をスキップ」や、押すと消える候補）。
 * そのままだと、キーボードで使う人が、画面の最初から選び直しになる
 */
export function useFocusFallback(target: RefObject<HTMLElement | null>) {
  const focused = useRef<Element>(null);
  useLayoutEffect(() => {
    if (!focused.current || focused.current.isConnected) return;
    focused.current = null;
    // 指で押したときは、キーボードがせり上がるので移さない
    if (!isTouch()) target.current?.focus({ preventScroll: true });
  });
  return {
    onFocus: (event: FocusEvent) => {
      focused.current = event.target;
    },
    onBlur: () => {
      focused.current = null;
    },
  };
}
