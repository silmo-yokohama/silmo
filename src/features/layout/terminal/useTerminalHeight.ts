"use client";
// 仕様: SCR-common, SCR-settings
import { type RefObject, useEffect, useState } from "react";

import {
  type HeightRange,
  INITIAL_TERMINAL_HEIGHT,
  leastTerminalHeight,
  limitTerminalHeight,
  terminalHeightRange,
} from "@/domain/terminal-height";

import { useSettings } from "../settings/settings-store";

/** 縮む部品（出力と、演出を止めるボタン）を、CSS の min-height まで縮めたときの高さ */
function measureLeast(panel: HTMLElement): number {
  const [terminal] = panel.getElementsByClassName("terminal");
  if (!(terminal instanceof HTMLElement)) return panel.offsetHeight;
  return leastTerminalHeight({
    panel: panel.offsetHeight,
    terminal: terminal.offsetHeight,
    parts: [...terminal.children].map(
      // 読み上げだけの部品は、min-height が auto になる
      (part) => parseFloat(getComputedStyle(part).minHeight) || 0,
    ),
  });
}

/** 画面の今の高さと、動かせる範囲。隠している間は測れない */
function measure(panel: HTMLElement | null, body: HTMLElement | null) {
  if (!panel?.parentElement || !body) return undefined;
  const value = panel.offsetHeight;
  if (value === 0) return undefined;
  const range = terminalHeightRange({
    least: measureLeast(panel),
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
  const { fontSize } = useSettings();
  const [height, setHeight] = useState<number | null>(null);
  const [shown, setShown] = useState<HeightRange & { value: number }>(
    INITIAL_TERMINAL_HEIGHT,
  );

  // 動かしたとき、窓の大きさが変わったとき、文字の大きさを変えたときに、いちばん低い高さと、読み上げに伝える値を合わせる
  useEffect(() => {
    if (!panel.current || !body.current) return;
    const observer = new ResizeObserver(() => {
      const range = measure(panel.current, body.current);
      if (range) setShown(range);
    });
    observer.observe(panel.current);
    observer.observe(body.current);
    // 演出が済んだときと、低いまま `claude` を開いたときは、パネルの大きさは同じで、出力の箱だけが変わる
    const [output] = panel.current.getElementsByClassName("terminal-scroll");
    if (output) observer.observe(output);
    return () => observer.disconnect();
  }, [panel, body, fontSize]);

  const resize = (size: number) => {
    const range = measure(panel.current, body.current);
    if (!range) return;
    // 古い下限が残っていると、CSS がそこで止めてしまう
    setShown(range);
    setHeight(limitTerminalHeight(size, range));
  };

  return { height, shown, resize };
}
