"use client";
// 仕様: SCR-terminal
import type { MouseEvent, ReactNode, Ref } from "react";

import { CLARITY_MASK } from "@/components/ui/clarity-marks";

type ChipProps = {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  onClick: (event: MouseEvent) => void;
};

function Chip({ children, className, disabled, onClick }: ChipProps) {
  return (
    <button
      type="button"
      className={`chip-button ${className ?? ""}`}
      // disabled にすると、押した直後にフォーカスが消える
      aria-disabled={disabled}
      onClick={onClick}
    >
      <span className="truncate">{children}</span>
    </button>
  );
}

type Props = {
  ref: Ref<HTMLDivElement>;
  commands: readonly string[];
  booting: boolean;
  busy: boolean;
  /** 打ちかけの文字があるか。あるときだけ「↵ 実行」を出す */
  drafting: boolean;
  onSkip: () => void;
  onSubmit: (event: MouseEvent) => void;
  onPress: (command: string, event: MouseEvent) => void;
};

/** プロンプトの下に並べる候補のボタン。起動演出の間は、スキップだけを出す */
export function Candidates(props: Props) {
  const { ref, commands, booting, busy, drafting } = props;
  const { onSkip, onSubmit, onPress } = props;
  return (
    <div
      ref={ref}
      // 打った文字に合わせて変わるので、何を打ったかが分かる
      {...CLARITY_MASK}
      role="group"
      aria-label="コマンドの候補"
      className="terminal-chips"
    >
      {booting ? (
        <Chip onClick={onSkip}>起動をスキップ</Chip>
      ) : (
        <>
          {drafting && (
            <Chip className="terminal-run" disabled={busy} onClick={onSubmit}>
              ↵ 実行
            </Chip>
          )}
          {commands.map((command) => (
            <Chip
              key={command}
              disabled={busy}
              onClick={(event) => onPress(command, event)}
            >
              {command}
            </Chip>
          ))}
        </>
      )}
    </div>
  );
}
