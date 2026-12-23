"use client";
// 仕様: SCR-terminal
// 設計: ARC-pages
import { type RefObject, useLayoutEffect, useState } from "react";

import { recall, type Recalled } from "@/domain/terminal/input";

/** 打ちかけの文字と、カーソルの位置。↑↓ で見ている履歴も持つ */
export function useDraft(
  input: RefObject<HTMLTextAreaElement | null>,
  history: readonly string[],
) {
  const [draft, setDraft] = useState("");
  const [caret, setCaret] = useState(0);
  const [recalled, setRecalled] = useState<Recalled>();

  // 文字が前と同じだと、React は入力欄を書き直さず、本当のカーソルが元の所に残る。描いた位置にそろえる
  useLayoutEffect(() => {
    const field = input.current;
    // 選んでいない欄を動かすと、Safari ではフォーカスが移る
    if (!field || field !== document.activeElement) return;
    if (field.selectionStart !== caret) field.setSelectionRange(caret, caret);
  }, [input, draft, caret]);

  const show = (text: string, at = text.length) => {
    setDraft(text);
    setCaret(at);
  };

  return {
    draft,
    caret,
    setCaret,
    change: (text: string, at?: number) => {
      setRecalled(undefined);
      show(text, at);
    },
    moveHistory: (step: 1 | -1) => {
      const next = recall(history, recalled, draft, step);
      if (!next) return;
      setRecalled(next.recalled);
      show(next.text);
    },
  };
}
