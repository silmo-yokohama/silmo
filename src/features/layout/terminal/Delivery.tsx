"use client";
// 仕様: SCR-contact, SCR-common
import { useEffect, useState } from "react";

import {
  advance,
  OUTCOME_LINES,
  type Outcome,
  progressText,
} from "@/domain/terminal/delivery";
import { text } from "@/domain/terminal/lines";

import { useReducedMotion } from "../useReducedMotion";
import { OutputRow } from "./OutputRow";

/** 1こまの間（ミリ秒）と、進む量（%）。待つ所まで1.5秒ほどで着く */
const FRAME = 80;
const STEP = 5;

/** 文の行だけを出すので、押しても何も起きない */
const NOTHING = () => {};

/**
 * 問い合わせを送っている間の進み具合。ほかのコマンドを打っても、裏で進み続ける。
 * 刻々と変わるバーは読み上げない。結果の行は、ほかのファイルへ移ったあとでも届くように読み上げる
 */
export function Delivery({ outcome }: { outcome: Promise<Outcome> }) {
  const reduced = useReducedMotion();
  const [result, setResult] = useState<Outcome | null>(null);
  const [percent, setPercent] = useState(0);
  useEffect(() => {
    let mounted = true;
    void outcome.then((value) => {
      if (mounted) setResult(value);
    });
    return () => {
      mounted = false;
    };
  }, [outcome]);

  const next = advance(percent, reduced ? 100 : STEP, result);
  useEffect(() => {
    if (next === percent) return;
    const timer = setTimeout(() => setPercent(next), reduced ? 0 : FRAME);
    return () => clearTimeout(timer);
  }, [next, percent, reduced]);

  return (
    <>
      <div aria-hidden="true">
        <OutputRow
          line={text(progressText(percent, result))}
          disabled
          onCommand={NOTHING}
        />
      </div>
      {result && next === percent && (
        <OutputRow line={OUTCOME_LINES[result]} disabled onCommand={NOTHING} />
      )}
    </>
  );
}
