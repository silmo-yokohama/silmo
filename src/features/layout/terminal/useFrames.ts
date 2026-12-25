"use client";
// 仕様: SCR-common, SCR-play
import { useEffect, useState } from "react";

/**
 * スピナーのこまを、順に繰り返す
 * @param interval 1こまの間（ミリ秒）
 */
export function useFrames<T>(
  frames: readonly T[],
  interval: number,
): T | undefined {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setFrame((prev) => prev + 1), interval);
    return () => clearInterval(timer);
  }, [interval]);
  return frames[frame % frames.length];
}
