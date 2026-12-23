"use client";
// 仕様: SCR-terminal
// 設計: ARC-pages
import type { KeyboardEvent, Ref } from "react";

import { CLARITY_SECRET } from "@/components/ui/clarity-marks";
import type { Place } from "@/domain/terminal/lines";

import { Prompt } from "./Prompt";

type Props = {
  ref: Ref<HTMLInputElement>;
  place: Place;
  /** 入力欄の中身 */
  draft: string;
  /** 画面に描く文字と、カーソルの位置。自動で打っている間は、入力欄の中身と違う */
  shown: string;
  caret: number;
  /** 演出の間や、押したコマンドを打って見せている間か */
  busy: boolean;
  readOnly: boolean;
  onChange: (text: string, caret: number) => void;
  onCaret: (caret: number) => void;
  onSubmit: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
};

const caretOf = ({ selectionStart, value }: HTMLInputElement) =>
  selectionStart ?? value.length;

/** 最後のプロンプトの行。文字の透明な入力欄に、打った文字とカーソルを重ねて描く（ARC-pages） */
export function PromptLine(props: Props) {
  const { ref, place, draft, shown, caret, busy, readOnly } = props;
  const { onChange, onCaret, onSubmit, onKeyDown } = props;
  /** カーソルが載っている1文字 */
  const [under = " "] = shown.slice(caret);
  return (
    <form
      className="terminal-prompt"
      data-busy={busy}
      autoComplete="off"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {/* プロンプトの文字や行の空いた所を押しても、入力欄を選べるようにする */}
      <label className="terminal-line">
        <Prompt place={place} />
        <span className="terminal-field">
          <input
            {...CLARITY_SECRET}
            ref={ref}
            className="terminal-input"
            aria-label="コマンドを入力"
            value={draft}
            readOnly={readOnly}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            onChange={({ target }) => onChange(target.value, caretOf(target))}
            onSelect={({ currentTarget }) => onCaret(caretOf(currentTarget))}
            onKeyDown={onKeyDown}
          />
          <span aria-hidden="true" className="terminal-typed">
            {shown.slice(0, caret)}
            {/* 打つたびに描き直して、点滅を、点いた所から始める */}
            <span key={`${caret}:${shown}`} className="terminal-cursor">
              {under}
            </span>
            {shown.slice(caret + under.length)}
          </span>
        </span>
      </label>
    </form>
  );
}
