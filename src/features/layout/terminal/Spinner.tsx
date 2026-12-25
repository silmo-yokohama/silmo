"use client";
// 仕様: SCR-common
import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "../useReducedMotion";
import { steadyDelay } from "./steady-delay";
import { useFrames } from "./useFrames";

const FRAMES = [..."⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"];

/** 短い待ちでは出さず、出したら少しの間は消さない */
function useSteady<T extends string | true>(label: T | null): T | null {
  const [shown, setShown] = useState<T | null>(null);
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

function Turning() {
  return (
    <span aria-hidden="true" className="text-term-ok">
      {useFrames(FRAMES, 80)}{" "}
    </span>
  );
}

/** 回る絵。視差効果を減らす設定のときは出さない */
function Frames() {
  return useReducedMotion() ? null : <Turning />;
}

type Props = {
  /** 待っているもの。待っていなければ `null` */
  waiting: string | null;
  /** 通信が切れていて、つながるのを待っているか */
  offline: boolean;
};

type StatusProps = { loading: boolean; offline: boolean };

/** ターミナルを隠して始めたとき、隠している間に出す、待っている印。ステータスバーに置く */
export function StatusSpinner({ loading, offline }: StatusProps) {
  const shown = useSteady(loading ? true : null);
  return (
    <span role="status" className="status-waiting">
      {shown !== null && (
        <>
          <Frames />
          {offline ? "オフライン" : "読み込み中"}
        </>
      )}
    </span>
  );
}

/** データを待っている間の1行 */
export function Spinner({ waiting, offline }: Props) {
  const reduced = useReducedMotion();
  const shown = useSteady(waiting);
  if (shown === null) return null;
  return (
    <p className="terminal-text" data-tone="muted">
      <Frames />
      {offline
        ? "通信が切れています。つながったら続けます"
        : reduced
          ? "loading..."
          : `fetching ${shown}...`}
    </p>
  );
}
