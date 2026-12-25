"use client";
// 仕様: SCR-terminal
// 設計: ARC-pages
import { type RefObject, useLayoutEffect, useState } from "react";

import {
  closeDraft,
  moveCaret,
  pickDraft,
  recallDraft,
  typeDraft,
  typedOf,
} from "@/domain/terminal/draft";

/** 打ちかけの文字と、カーソルの位置。↑↓ で見ている履歴と、選んでいる候補も持つ */
export function useDraft(
  input: RefObject<HTMLTextAreaElement | null>,
  history: readonly string[],
) {
  const [draft, setDraft] = useState(() => typeDraft(""));
  const { text, caret, picked, closed = false } = draft;

  // 文字が前と同じだと、React は入力欄を書き直さず、本当のカーソルが元の所に残る。描いた位置にそろえる
  useLayoutEffect(() => {
    const field = input.current;
    // 選んでいない欄を動かすと、Safari ではフォーカスが移る
    if (!field || field !== document.activeElement) return;
    if (field.selectionStart !== caret) field.setSelectionRange(caret, caret);
  }, [input, text, caret]);

  return {
    draft: text,
    caret,
    /** 候補を探すもとの文字 */
    typed: typedOf(draft),
    /** 選んでいる候補の番号 */
    picked: picked?.index,
    /** Esc で候補を閉じたか */
    closed,
    /** 欄の中でカーソルが動いた */
    setCaret: (value: string, at: number) =>
      setDraft((now) => moveCaret(now, value, at)),
    change: (next: string, at?: number) => setDraft(typeDraft(next, at)),
    moveHistory: (step: 1 | -1) =>
      setDraft((now) => recallDraft(now, history, step)),
    pick: (index: number, line: string) =>
      setDraft((now) => pickDraft(now, index, line)),
    /** 打つ行の文字は残して、候補を選んでいないことにする */
    unpick: () => setDraft((now) => ({ ...now, picked: undefined })),
    closeList: () => setDraft(closeDraft),
    /** 打つ行を選び直したら、閉じた候補をまた出せるようにする */
    reopenList: () => setDraft((now) => ({ ...now, closed: false })),
  };
}
