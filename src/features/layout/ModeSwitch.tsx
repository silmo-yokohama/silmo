"use client";
// 仕様: SCR-common
import type { ViewMode } from "@/domain/files";

const LABELS: [ViewMode, string][] = [
  ["preview", "プレビュー"],
  ["source", "ソース"],
];

type Props = {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
  className: string;
};

/** プレビューとソースの切り替え。PC ではタブの右に、スマホでは上のバーに置く */
export function ModeSwitch({ mode, onChange, className }: Props) {
  return (
    <div
      role="group"
      aria-label="表示の切り替え"
      className={`mode-switch ${className}`}
    >
      {LABELS.map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={mode === value}
          className="mode-button"
          onClick={() => onChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
