"use client";
// 仕様: SCR-play
import { useFrames } from "./useFrames";

const FRAMES = [
  "010010",
  "001100",
  "100101",
  "111010",
  "111101",
  "010111",
  "101011",
  "111000",
  "110011",
  "110101",
];

/** ジョークスクリプトが流れている間、プロンプトの代わりに出す2進数のスピナー */
export function BinarySpinner({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="text-term-ok">
      {useFrames(FRAMES, 80)} running {name} ...
    </span>
  );
}
