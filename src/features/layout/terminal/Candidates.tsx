"use client";
// 仕様: SCR-terminal, SCR-play
import {
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useEffect,
} from "react";

import { CLARITY_MASK } from "@/components/ui/clarity-marks";
import { JOKE_BUTTON } from "@/domain/terminal/input";

type ChipProps = {
  children: ReactNode;
  /** 字だけでは何が起きるか分からないときの、読み上げの名前 */
  label?: string | undefined;
  className?: string;
  disabled?: boolean;
  onClick: (event: MouseEvent) => void;
};

function Chip(props: ChipProps) {
  const { children, label, className, disabled, onClick } = props;
  return (
    <button
      type="button"
      className={`chip-button ${className ?? ""}`}
      aria-label={label}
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
  /** スクリプトか、`claude` の返事が流れているか */
  playing: boolean;
  busy: boolean;
  /** 打ちかけの文字。あるときだけ「↵ 実行」を出す */
  draft: string;
  onSkip: () => void;
  onStop: () => void;
  onSubmit: (event: MouseEvent) => void;
  onPress: (command: string, event: MouseEvent) => void;
};

/** プロンプトの下に並べる候補のボタン。起動演出とスクリプトの間は、止めるボタンだけを出す */
export function Candidates(props: Props) {
  const { ref, commands, booting, playing, busy, draft } = props;
  const { onSkip, onStop, onSubmit, onPress } = props;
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
        <Chip key="skip" onClick={onSkip}>
          起動をスキップ
        </Chip>
      ) : playing ? (
        <Chip key="stop" onClick={onStop}>
          ^C 止める
        </Chip>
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
              label={command === JOKE_BUTTON ? "おまかせで何か打つ" : undefined}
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
