"use client";
// 仕様: 全体
import type { KeyboardEvent, PointerEvent } from "react";

/** 矢印キー1回で動かす幅（px）。文字1〜2個ぶんで、細かく合わせやすい */
const KEY_STEP = 16;

type Props = {
  /** 何の大きさを変えるか */
  label: string;
  /** 大きさを変える相手の id */
  controls: string;
  value: number;
  /** 読み上げに伝える範囲。範囲に収めるのは `onChange` を受けた側 */
  min: number;
  max: number;
  /** 動かした先の幅（px）を渡す */
  onChange: (size: number) => void;
};

/** 左右の境目。つまむか、選んで左右の矢印キーを押すと、左側の幅が変わる */
export function ResizeHandle(props: Props) {
  const { label, controls, value, min, max, onChange } = props;
  // 画面の幅で狭められていることがあるので、値ではなく、見えている大きさから動かす
  const target = () =>
    document.getElementById(controls)?.getBoundingClientRect();

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    onChange(event.clientX - (target()?.left ?? 0));
  };

  const pressKey = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -KEY_STEP, ArrowRight: KEY_STEP }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    onChange((target()?.width ?? value) + step);
  };

  return (
    <div
      role="separator"
      aria-label={label}
      aria-controls={controls}
      aria-orientation="vertical"
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      className="resize-handle"
      onPointerDown={grab}
      onPointerMove={drag}
      onKeyDown={pressKey}
    />
  );
}
