"use client";
// 仕様: SCR-common
import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "../useReducedMotion";
import { steadyDelay } from "./steady-delay";

const FRAMES = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
const FRAME_INTERVAL = 80;

/** 短い待ちでは出さず、出したら少しの間は消さない */
function useSteady(label: string | null): string | null {
  const [shown, setShown] = useState<string | null>(null);
  /** 出し始めた時刻。出していなければ `null` */
  const since = useRef<number | null>(null);
  useEffect(() => {
    const timer = setTimeout(
      () => {
        since.current =
          label === null ? null : (since.current ?? performance.now());
        setShown(label);
      },
      steadyDelay(label !== null, since.current, performance.now()),
    );
    return () => clearTimeout(timer);
  }, [label]);
  return shown;
}

function Frames() {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(
      () => setFrame((prev) => prev + 1),
      FRAME_INTERVAL,
    );
    return () => clearInterval(timer);
  }, []);
  return (
    <span aria-hidden="true" className="text-term-ok">
      {FRAMES[frame % FRAMES.length]}{" "}
    </span>
  );
}

type Props = {
  /** 待っているもの。待っていなければ `null` */
  waiting: string | null;
  /** 通信が切れていて、つながるのを待っているか */
  offline: boolean;
};

/** データを待っている間の1行 */
export function Spinner({ waiting, offline }: Props) {
  const reduced = useReducedMotion();
  const shown = useSteady(waiting);
  if (shown === null) return null;
  return (
    <p className="terminal-text" data-tone="muted">
      {!reduced && <Frames />}
      {offline
        ? "通信が切れています。つながったら続けます"
        : reduced
          ? "loading..."
          : `fetching ${shown}...`}
    </p>
  );
}
