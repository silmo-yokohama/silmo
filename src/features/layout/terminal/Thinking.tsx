"use client";
// 仕様: SCR-play
import { useFrames } from "./useFrames";

const FRAMES = [..."·✢✶✻✽✻✶✢"];

/** `claude` が考えている間の1行。言葉が替わっても、こまは続けて回す。読み上げない */
export function Thinking({ word }: { word: string }) {
  return (
    <p aria-hidden="true" className="terminal-text" data-tone="error">
      <span className="inline-block w-[2ch]">{useFrames(FRAMES, 120)}</span>
      {word}
    </p>
  );
}
