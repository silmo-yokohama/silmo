"use client";
// 仕様: SCR-terminal
import {
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useEffect,
} from "react";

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
  ref: RefObject<HTMLDivElement | null>;
  commands: readonly string[];
  booting: boolean;
  busy: boolean;
  /** 打ちかけの文字。あるときだけ「↵ 実行」を出す */
  draft: string;
  onSkip: () => void;
  onSubmit: (event: MouseEvent) => void;
  onPress: (command: string, event: MouseEvent) => void;
};

/** プロンプトの下に並べる候補のボタン。起動演出の間は、スキップだけを出す */
export function Candidates(props: Props) {
  const { ref, commands, booting, busy, draft } = props;
  const { onSkip, onSubmit, onPress } = props;
  // 横に送ってあっても、打ったら先頭の「↵ 実行」から見せる
  useEffect(() => {
    ref.current?.scrollTo({ left: 0 });
  }, [ref, draft]);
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
          {draft.trim() && (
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
