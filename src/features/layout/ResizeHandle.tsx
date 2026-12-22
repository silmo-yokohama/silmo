'use client';
// 仕様: SCR-common
import type { KeyboardEvent, PointerEvent } from 'react';

/** 矢印キー1回で動かす幅（px）。文字1〜2個ぶんで、細かく合わせやすい */
const KEY_STEP = 16;

type Props = {
  label: string;
  /** 境目の線の向き。`vertical` なら左右に、`horizontal` なら上下に動かす */
  orientation: 'vertical' | 'horizontal';
  value: number;
  min: number;
  max: number;
  /** つまみ始めたときの、実際の大きさ（px） */
  measure: () => number;
  /** 右か下へ動かすと大きくなるなら 1、小さくなるなら -1 */
  direction: 1 | -1;
  onChange: (size: number) => void;
  className?: string;
};

/** 境目をつまんで大きさを変える。マウス、指、矢印キーのどれでも動く */
export function ResizeHandle(props: Props) {
  const { label, orientation, value, min, max, measure, direction, onChange, className } = props;
  const position = (event: PointerEvent) =>
    orientation === 'vertical' ? event.clientX : event.clientY;

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    const handle = event.currentTarget;
    const from = position(event);
    const size = measure();
    handle.setPointerCapture(event.pointerId);
    const move = (e: globalThis.PointerEvent) => {
      const now = orientation === 'vertical' ? e.clientX : e.clientY;
      onChange(size + (now - from) * direction);
    };
    const stop = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', stop);
      handle.removeEventListener('pointercancel', stop);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
  };

  const pressKey = (event: KeyboardEvent) => {
    const [back, forward] =
      orientation === 'vertical' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    if (event.key !== back && event.key !== forward) return;
    event.preventDefault();
    onChange(measure() + (event.key === forward ? KEY_STEP : -KEY_STEP) * direction);
  };

  return (
    <div
      role="separator"
      aria-label={label}
      aria-orientation={orientation}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={startDrag}
      onKeyDown={pressKey}
      className={`resize-handle ${className ?? ''}`}
      data-orientation={orientation}
    >
      <span aria-hidden="true" />
    </div>
  );
}
