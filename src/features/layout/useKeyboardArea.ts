"use client";
// 仕様: SCR-common
// 設計: ARC-pages
import { type RefObject, useEffect, useState } from "react";

/** これより大きく縮んだら、キーボードが出たとみなす高さ（px）。住所のバーの出入りでは縮まない大きさにした */
const KEYBOARD_MIN = 150;

/** 画面のうち、キーボードに隠れずに見えている範囲（px） */
type VisibleArea = { top: number; height: number };

/**
 * `target` の中に打っていてキーボードが出ている間、見えている範囲を返す。出ていなければ `null`。
 * iPhone の Safari も Android の Chrome も、キーボードで縮むのは画面ではなく「見えている範囲」だけなので、自分で合わせる
 */
export function useKeyboardArea(
  target: RefObject<HTMLElement | null>,
): VisibleArea | null {
  const [area, setArea] = useState<VisibleArea | null>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      const typing = target.current?.contains(document.activeElement) ?? false;
      // 指で拡大しているときも見える範囲は縮むので、拡大の分を戻して比べる
      const hidden = window.innerHeight - viewport.height * viewport.scale;
      if (!typing || hidden < KEYBOARD_MIN) return setArea(null);
      const { offsetTop: top, height } = viewport;
      setArea((prev) =>
        prev?.top === top && prev.height === height ? prev : { top, height },
      );
    };
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
  }, [target]);
  return area;
}
