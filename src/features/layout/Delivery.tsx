'use client';
// 仕様: SCR-contact
import { useEffect, useState } from 'react';

import { advance, OUTCOME_LINES, progressText, type Outcome } from '@/domain/terminal/delivery';
import type { OutputLine } from '@/domain/terminal/lines';

import { useReducedMotion } from './useReducedMotion';

/** 1こまの間（ミリ秒）と、進む量（%）。待つ所まで1.5秒ほどで着く */
const FRAME = 80;
const STEP = 5;

type Props = {
  outcome: Promise<Outcome>;
  /** 終わったときの行の出し方 */
  renderLine: (line: OutputLine) => React.ReactNode;
};

/**
 * 問い合わせを送っている間の進み具合。ほかのコマンドを打っても、裏で進み続ける。
 * 結果はフォームの側が読み上げるので、ここは読み上げない
 */
export function Delivery({ outcome, renderLine }: Props) {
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
    <div aria-hidden="true">
      {renderLine({ kind: 'text', text: progressText(percent, result) })}
      {result && next === percent && renderLine(OUTCOME_LINES[result])}
    </div>
  );
}
