"use client";
// 仕様: SCR-play
import { useEffect, useState } from "react";

import { useReducedMotion } from "../useReducedMotion";

const TRAIN = [
  " ____  ____",
  "|[]  ||[] |___",
  "|___________|_>",
  " o-o    o-o",
];
/** 走り始める位置と、そこから画面を出きるまでに進む長さ（文字数） */
const START = 36;
const DISTANCE = START + 16;
/** 1こまで進む長さ（文字数）と、その間（ミリ秒） */
const STRIDE = 2;
const INTERVAL = 60;

/** 右から左へ1回だけ走る機関車。出きったら消える。視差効果を減らす設定のときは、走らずに止まっている */
export function Train() {
  const reduced = useReducedMotion();
  const [moved, setMoved] = useState(0);
  const gone = moved >= DISTANCE;
  useEffect(() => {
    if (reduced || gone) return;
    const timer = setTimeout(() => setMoved(moved + STRIDE), INTERVAL);
    return () => clearTimeout(timer);
  }, [reduced, gone, moved]);

  if (gone) return null;
  const left = reduced ? 0 : START - moved;
  const shown = TRAIN.map((line) =>
    left >= 0 ? " ".repeat(left) + line : line.slice(-left),
  );
  return (
    <pre aria-hidden="true" className="terminal-train">
      {shown.join("\n")}
    </pre>
  );
}
