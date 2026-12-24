"use client";
// 仕様: SCR-terminal
// 設計: ARC-pages
import { type RefObject, useLayoutEffect, useState } from "react";

import { recall, type Recalled } from "@/domain/terminal/input";

/** Tab と矢印で選んでいる候補。`typed` は、選ぶ前に打っていた文字 */
type Picked = { typed: string; index: number };

/** 打ちかけの文字と、カーソルの位置。↑↓ で見ている履歴と、選んでいる候補も持つ */
export function useDraft(
  input: RefObject<HTMLTextAreaElement | null>,
  history: readonly string[],
) {
  const [draft, setDraft] = useState("");
  const [caret, setCaret] = useState(0);
  const [recalled, setRecalled] = useState<Recalled>();
  const [picked, setPicked] = useState<Picked>();
  /** Esc で候補を閉じたか */
  const [closed, setClosed] = useState(false);
  /** 候補を探すもとの文字。選んでいる間は一覧が変わらないように、選ぶ前の文字のままにする */
  const typed = picked?.typed ?? draft;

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
    setPicked(undefined);
    setClosed(false);
  };

  return {
    draft,
    typed,
    caret,
    setCaret,
    /** 選んでいる候補の番号 */
    picked: picked?.index,
    closed,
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
    /** 候補を選んで、打つ行に入れる */
    pick: (index: number, line: string) => {
      setRecalled(undefined);
      show(line);
      setPicked({ typed, index });
    },
    /** 候補を閉じる。選んでいる途中なら、選ぶ前の文字に戻す */
    closeList: () => {
      if (picked) show(typed);
      setClosed(true);
    },
    /** 打つ行を選び直したら、閉じた候補をまた出せるようにする */
    reopenList: () => setClosed(false),
  };
}
