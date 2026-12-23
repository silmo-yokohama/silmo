"use client";
// 仕様: SCR-common
import type { KeyboardEvent, PointerEvent } from "react";

/** 矢印キー1回で動かす幅（px）。文字1〜2個ぶんで、細かく合わせやすい */
const KEY_STEP = 16;

type Props = {
  /** 何の大きさを変えるか */
  label: string;
  /** 大きさを変える相手の id */
  controls: string;
  value: number;
  min: number;
  max: number;
  onChange: (size: number) => void;
};

/** 左右の境目。つまむか、選んで左右の矢印キーを押すと、左側の幅が変わる */
export function ResizeHandle(props: Props) {
  const { label, controls, value, min, max, onChange } = props;
  const change = (size: number) =>
    onChange(Math.round(Math.min(max, Math.max(min, size))));

  // 画面の幅で狭められていることがあるので、値ではなく、見えている大きさから動かす
  const target = () =>
    document.getElementById(controls)?.getBoundingClientRect();

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    change(event.clientX - (target()?.left ?? 0));
  };

  const pressKey = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -KEY_STEP, ArrowRight: KEY_STEP }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    change((target()?.width ?? value) + step);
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
      onPointerDown={(event) =>
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      onPointerMove={drag}
      onKeyDown={pressKey}
    />
  );
}
