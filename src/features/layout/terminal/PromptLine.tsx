"use client";
// 仕様: SCR-terminal, SCR-play
// 設計: ARC-pages
import type { KeyboardEvent, Ref } from "react";

import { CLARITY_SECRET } from "@/components/ui/clarity-marks";
import { isEnter, oneLine } from "@/domain/terminal/input";
import type { Place } from "@/domain/terminal/lines";

import { BinarySpinner } from "./BinarySpinner";
import { Prompt } from "./Prompt";

type Props = {
  ref: Ref<HTMLTextAreaElement>;
  place: Place;
  /** 入力欄の中身 */
  draft: string;
  /** 画面に描く文字と、カーソルの位置。自動で打っている間は、入力欄の中身と違う */
  shown: string;
  caret: number;
  /** 演出の間や、押したコマンドを打って見せている間か */
  busy: boolean;
  readOnly: boolean;
  /** 流れているスクリプトの名前。あれば、プロンプトの代わりにスピナーを出す */
  running: string | null;
  onChange: (text: string, caret: number) => void;
  onCaret: (caret: number) => void;
  onSubmit: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
};

/** 最後のプロンプトの行。文字の透明な入力欄に、打った文字とカーソルを重ねて描く（ARC-pages）。長い文字を折り返すので textarea にする */
export function PromptLine(props: Props) {
  const { ref, place, draft, shown, caret, busy, readOnly } = props;
  const { running } = props;
  const { onChange, onCaret, onSubmit, onKeyDown } = props;
  /** カーソルが載っている1文字 */
  const [under = " "] = shown.slice(caret);
  return (
    <div className="terminal-prompt" data-place={place} data-busy={busy}>
      {/* プロンプトの文字や行の空いた所を押しても、入力欄を選べるようにする */}
      <label className="terminal-line">
        {running === null ? (
          <Prompt place={place} />
        ) : (
          <BinarySpinner name={running} />
        )}
        <span className="terminal-field">
          <textarea
            {...CLARITY_SECRET}
            ref={ref}
            className="terminal-input"
            aria-label={
              place === "claude"
                ? "Claude Codeに送る文を入力"
                : "コマンドを入力"
            }
            value={draft}
            readOnly={readOnly}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            onChange={({ target, nativeEvent }) => {
              if (isEnter(nativeEvent)) return onSubmit();
              const typed = oneLine(target.value, target.selectionStart);
              onChange(typed.text, typed.caret);
            }}
            onSelect={({ currentTarget }) =>
              onCaret(currentTarget.selectionStart)
            }
            onKeyDown={onKeyDown}
          />
          <span aria-hidden="true" className="terminal-typed">
            {running === null && (
              <>
                {shown.slice(0, caret)}
                {/* 打つたびに描き直して、点滅を、点いた所から始める */}
                <span key={`${caret}:${shown}`} className="terminal-cursor">
                  {under}
                </span>
                {shown.slice(caret + under.length)}
              </>
            )}
          </span>
        </span>
      </label>
    </div>
  );
}
