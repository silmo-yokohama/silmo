"use client";
// 仕様: 全体
import { type KeyboardEvent, type PointerEvent, useRef } from "react";

import {
  draggedSize,
  grabOffset,
  type Orientation,
  steppedSize,
} from "./resize";

type Props = {
  /** 何の大きさを変えるか */
  label: string;
  /** 大きさを変える相手の id */
  controls: string;
  orientation: Orientation;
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
  const offset = useRef(0);
  // 画面の大きさで狭められていることがあるので、値ではなく、見えている大きさから動かす
  const target = () =>
    document.getElementById(controls)?.getBoundingClientRect() ?? new DOMRect();

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    offset.current = grabOffset(orientation, event, target());
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    onChange(draggedSize(orientation, event, offset.current, target()));
  };

  const pressKey = (event: KeyboardEvent) => {
    const size = steppedSize(orientation, event.key, target());
    if (size === undefined) return;
    event.preventDefault();
    onChange(size);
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
