'use client';
// 仕様: SCR-common
import { useEffect, useRef, useState } from 'react';

import { useReducedMotion } from './useReducedMotion';

/** これより短い待ちでは出さない（ミリ秒） */
const SHOW_AFTER = 100;
/** 出したら、これだけは見せる（ミリ秒）。一瞬で消えて、ちらつかないようにする */
const SHOW_AT_LEAST = 300;

const FRAMES = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
const FRAME_INTERVAL = 80;

/** 待っている間の1行。`label` が `null` なら待っていない */
export function Spinner({ label }: { label: string | null }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState<string | null>(null);
  const [frame, setFrame] = useState(0);
  const since = useRef(0);

  useEffect(() => {
    if (label !== null) {
      const timer = setTimeout(() => {
        if (since.current === 0) since.current = Date.now();
        setShown(label);
      }, SHOW_AFTER);
      return () => clearTimeout(timer);
    }
    const rest = Math.max(0, since.current + SHOW_AT_LEAST - Date.now());
    const timer = setTimeout(() => {
      since.current = 0;
      setShown(null);
    }, rest);
    return () => clearTimeout(timer);
  }, [label]);

  const spinning = shown !== null && !reduced;
  useEffect(() => {
    if (!spinning) return;
    const timer = setInterval(() => setFrame((prev) => prev + 1), FRAME_INTERVAL);
    return () => clearInterval(timer);
  }, [spinning]);

  if (shown === null) return null;
  return (
    <p className="terminal-text" data-tone="muted">
      {reduced ? (
        'loading...'
      ) : (
        <>
          <span aria-hidden="true" className="text-term-ok">
            {FRAMES[frame % FRAMES.length]}{' '}
          </span>
          {shown}
        </>
      )}
    </p>
  );
}

/** `claude` が考えている間の1行。言葉が替わっても、こまは続けて回す */
const THINKING_FRAMES = '·✢✳✶✻✽✻✶✳✢';
const THINKING_INTERVAL = 120;

export function ThinkingSpinner({ word }: { word: string }) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setFrame((prev) => prev + 1), THINKING_INTERVAL);
    return () => clearInterval(timer);
  }, []);
  return (
    <p aria-hidden="true" className="terminal-text text-term-error">
      <span className="inline-block w-[2ch]">
        {THINKING_FRAMES[frame % THINKING_FRAMES.length]}
      </span>
      {word}
    </p>
  );
}

/** ジョークスクリプトが流れている間の1行に出す、2進数のこま */
const BINARY_FRAMES = [
  '010010',
  '001100',
  '100101',
  '111010',
  '111101',
  '010111',
  '101011',
  '111000',
  '110011',
  '110101',
];

/** ジョークスクリプトが流れている間、プロンプトの代わりに出す */
export function BinarySpinner({ label }: { label: string }) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setFrame((prev) => prev + 1), FRAME_INTERVAL);
    return () => clearInterval(timer);
  }, []);
  return (
    <span className="text-term-ok">
      {BINARY_FRAMES[frame % BINARY_FRAMES.length]} {label}
    </span>
  );
}
