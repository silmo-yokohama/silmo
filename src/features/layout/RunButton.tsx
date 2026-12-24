"use client";
// 仕様: SCR-play
import { Icon } from "@/components/ui/Icon";

const LABEL = "ターミナルで実行";

type Props = { onRun: () => void; className: string };

/** 開いているスクリプトを、ターミナルで走らせる▷。表示の切り替えと同じ場所に出す */
export function RunButton({ onRun, className }: Props) {
  return (
    <button
      type="button"
      className={`run-button ${className}`}
      title={LABEL}
      aria-label={LABEL}
      onClick={onRun}
    >
      <Icon name="play" size={18} />
    </button>
  );
}
