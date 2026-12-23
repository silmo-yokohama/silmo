"use client";
// 仕様: SCR-common
import { type RefObject, useEffect, useState } from "react";

import {
  type HeightRange,
  INITIAL_TERMINAL_HEIGHT,
  limitTerminalHeight,
  terminalHeightRange,
} from "@/domain/terminal-height";

/** 測るまでの間、読み上げに伝える高さ。PC の最初の高さと、文字が標準の大きさのときの範囲 */
const INITIAL = { value: INITIAL_TERMINAL_HEIGHT, min: 111, max: 640 };

/** 縮む部品（出力と候補）を、CSS の min-height まで縮めたときの高さ */
function leastHeight(panel: HTMLElement): number {
  const parts = panel.querySelectorAll<HTMLElement>(
    ".terminal-scroll, .terminal-chips",
  );
  return [...parts].reduce(
    (rest, part) =>
      rest - part.offsetHeight + parseFloat(getComputedStyle(part).minHeight),
    panel.offsetHeight,
  );
}

/** 画面の今の高さと、動かせる範囲。隠している間は測れない */
function measure(panel: HTMLElement | null, body: HTMLElement | null) {
  if (!panel?.parentElement || !body || panel.hidden) return undefined;
  const value = panel.offsetHeight;
  const range = terminalHeightRange({
    least: leastHeight(panel),
    editor: panel.parentElement.clientHeight,
    shared: value + body.offsetHeight,
    rootFont: parseFloat(getComputedStyle(document.documentElement).fontSize),
  });
  return { ...range, value };
}

/**
 * ターミナルの高さ。動かすまでは CSS の最初の高さのまま
 * @param body 高さを分け合う、本文の箱
 */
export function useTerminalHeight(
  panel: RefObject<HTMLElement | null>,
  body: RefObject<HTMLElement | null>,
) {
  const [height, setHeight] = useState<number | null>(null);
  const [shown, setShown] = useState<HeightRange & { value: number }>(INITIAL);

  // 動かしたときも、窓の大きさが変わったときも、読み上げに伝える値を合わせる
  useEffect(() => {
    if (!panel.current || !body.current) return;
    const observer = new ResizeObserver(() => {
      const range = measure(panel.current, body.current);
      if (range) setShown(range);
    });
    observer.observe(panel.current);
    observer.observe(body.current);
    return () => observer.disconnect();
  }, [panel, body]);

  const resize = (size: number) => {
    const range = measure(panel.current, body.current);
    if (range) setHeight(limitTerminalHeight(size, range));
  };

  return { height, shown, resize };
}
