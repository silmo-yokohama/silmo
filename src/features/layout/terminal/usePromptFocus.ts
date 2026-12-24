"use client";
// 仕様: SCR-terminal
import { type RefObject, useEffect, useRef, useState } from "react";

/**
 * 打つ行を選んでいるか。候補は、その間だけ出す。
 * ターミナルの中を押している間は、フォーカスが外れても、選んでいることにしておく。
 * 押した瞬間に候補が消えると、上の行がずれて、押した行の `click` が届かず、文字も選べないため
 */
export function usePromptFocus(input: RefObject<HTMLElement | null>) {
  const [focused, setFocused] = useState(false);
  const pressing = useRef(false);

  useEffect(() => {
    const release = () => {
      if (!pressing.current) return;
      pressing.current = false;
      // `click` は、離した知らせのすぐあとに届く。それを待ってから決める
      setTimeout(() => setFocused(input.current === document.activeElement));
    };
    window.addEventListener("mouseup", release);
    // 選んだ文字をドラッグすると、離しても `mouseup` は来ない
    window.addEventListener("dragend", release);
    // 右クリックのメニューを出したときも、`mouseup` が来ないことがある
    window.addEventListener("contextmenu", release);
    return () => {
      window.removeEventListener("mouseup", release);
      window.removeEventListener("dragend", release);
      window.removeEventListener("contextmenu", release);
    };
  }, [input]);

  return {
    focused,
    onFocus: () => setFocused(true),
    onBlur: () => {
      if (!pressing.current) setFocused(false);
    },
    /** ターミナルの中を押し始めた。指で押したときも、フォーカスが動く前に来る */
    onPress: () => {
      pressing.current = true;
    },
  };
}
