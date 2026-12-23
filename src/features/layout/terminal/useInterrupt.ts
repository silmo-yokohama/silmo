"use client";
// 仕様: SCR-play
import { type RefObject, useEffect, useEffectEvent } from "react";

import { interrupt } from "@/domain/terminal/input";

import { isComposing } from "./is-composing";

const isInterrupt = (event: KeyboardEvent) =>
  // 大文字に固定していても効かせる。Shift を足した Ctrl+Shift+C は、写すキーに使う端末がある
  event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === "c";

const asField = (target: EventTarget | null) =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
    ? target
    : null;

type Options = Pick<
  Parameters<typeof interrupt>[0],
  "playing" | "busy" | "place" | "draft"
> & {
  /** ターミナルの打つ欄 */
  input: RefObject<HTMLTextAreaElement | null>;
  onStop: () => void;
  onErase: () => void;
  onExit: () => void;
};

/** Ctrl+C を受ける。ツリーや候補のボタンを押したあとは、フォーカスが打つ所にないので、画面のどこでも受ける */
export function useInterrupt(options: Options) {
  const press = useEffectEvent((event: KeyboardEvent) => {
    if (!isInterrupt(event)) return;
    const { input, onStop, onErase, onExit, ...state } = options;
    const field = asField(event.target);
    const action = interrupt({
      ...state,
      elsewhere: field !== null && field !== input.current,
      // ブランチの一覧を開いている間も、後ろのターミナルは見ていない
      hidden:
        Boolean(input.current?.closest("[hidden]")) ||
        document.querySelector("dialog[open]") !== null,
      repeated: event.repeat,
      composing: isComposing(event),
      selected: window.getSelection()?.isCollapsed === false,
      field: field && { start: field.selectionStart, end: field.selectionEnd },
    });
    if (!action) return;
    event.preventDefault();
    if (action === "stop") onStop();
    else if (action === "erase") onErase();
    else onExit();
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => press(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}
