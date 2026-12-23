"use client";
// 仕様: SCR-common
// 設計: ARC-pages
import { useLayoutEffect, useRef } from "react";

/**
 * 箱の表示の位置を `view` ごとに覚え、`view` が変わったら戻す。初めて出すものは一番上から始める。
 * ブラウザは画面全体の位置しか戻さないので、自分で戻す
 */
export function useScrollPosition<T extends HTMLElement>(view: string) {
  const box = useRef<T>(null);
  const positions = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    if (box.current) box.current.scrollTop = positions.current.get(view) ?? 0;
  }, [view]);

  const remember = () => {
    if (box.current) positions.current.set(view, box.current.scrollTop);
  };
  return { box, remember };
}
