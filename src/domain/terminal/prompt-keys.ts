// 仕様: SCR-terminal, SCR-play
import type { Place } from "./lines";

/** 打つ行の今の様子 */
export type PromptState = {
  place: Place;
  /** 候補が出ているか */
  listed: boolean;
  /** Tab と矢印で候補を選んでいるか */
  picking: boolean;
  /** 押したコマンドを、打って見せている途中か */
  pressing: boolean;
  /** 演出の間も含めて、打ったものを動かせないか */
  busy: boolean;
};

/** 打つ行でキーを押したときにすること。`stay` は、何もせず、ほかの部品へも移らない */
export type KeyAction =
  | { type: "pick" | "history"; step: 1 | -1 }
  | { type: "close" }
  | { type: "stay" };

/** 打つ行で押したキーの受け方。`null` なら、ブラウザに任せる（Tab なら、ほかの部品へ移る） */
export function keyActionOf(
  { key, shiftKey }: { key: string; shiftKey: boolean },
  { place, listed, picking, pressing, busy }: PromptState,
): KeyAction | null {
  switch (key) {
    case "Tab":
      // 打って見せている間は候補が消える。続けて選ぶつもりの Tab で、ほかの部品へ飛ばさない
      if (pressing) return { type: "stay" };
      // 候補が出ていないときと、選ぶ前の Shift+Tab では、ほかの部品へ抜けられるようにする
      if (!listed || (shiftKey && !picking)) return null;
      return { type: "pick", step: shiftKey ? -1 : 1 };
    case "ArrowUp":
    case "ArrowDown": {
      const step = key === "ArrowUp" ? -1 : 1;
      if (picking) return { type: "pick", step };
      // `claude` に、シェルの履歴は出さない
      return busy || place === "claude"
        ? { type: "stay" }
        : { type: "history", step };
    }
    case "Escape":
      return busy ? null : { type: "close" };
    default:
      return null;
  }
}
