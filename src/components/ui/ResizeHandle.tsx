"use client";
// 仕様: 全体
import { type KeyboardEvent, type PointerEvent, useRef } from "react";

/** 矢印キー1回で動かす幅（px）。文字1〜2個ぶんで、細かく合わせやすい */
const KEY_STEP = 16;

type Props = {
  /** 何の大きさを変えるか */
  label: string;
  /** 大きさを変える相手の id */
  controls: string;
  /** 境目の線の向き。`vertical` は左側の幅を、`horizontal` は下側の高さを変える */
  orientation: "vertical" | "horizontal";
  value: number;
  /** 読み上げに伝える範囲。範囲に収めるのは `onChange` を受けた側 */
  min: number;
  max: number;
  /** 動かした先の大きさ（px）を渡す */
  onChange: (size: number) => void;
};

/** 大きさを変える境目。つまむか、選んで矢印キーを押す */
export function ResizeHandle(props: Props) {
  const { label, controls, orientation, value, min, max, onChange } = props;
  const vertical = orientation === "vertical";
  /** つまんだ所と、相手の端とのずれ（px）。つまんだときに、大きさが飛ばないようにする */
  const offset = useRef(0);
  // 画面の大きさで狭められていることがあるので、値ではなく、見えている大きさから動かす
  const target = () =>
    document.getElementById(controls)?.getBoundingClientRect() ?? new DOMRect();

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const { right, top } = target();
    offset.current = vertical ? event.clientX - right : event.clientY - top;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const { left, bottom } = target();
    onChange(
      vertical
        ? event.clientX - offset.current - left
        : bottom - (event.clientY - offset.current),
    );
  };

  const pressKey = (event: KeyboardEvent) => {
    const [smaller, bigger] = vertical
      ? ["ArrowLeft", "ArrowRight"]
      : ["ArrowDown", "ArrowUp"];
    if (event.key !== smaller && event.key !== bigger) return;
    event.preventDefault();
    const { width, height } = target();
    const step = event.key === bigger ? KEY_STEP : -KEY_STEP;
    onChange((vertical ? width : height) + step);
  };

  return (
    <div
      role="separator"
      aria-label={label}
      aria-controls={controls}
      aria-orientation={orientation}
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
