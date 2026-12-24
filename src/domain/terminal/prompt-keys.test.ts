// 仕様: SCR-terminal, SCR-play
import { describe, expect, test } from "vitest";

import { keyActionOf, type PromptState } from "./prompt-keys";

const act = (key: string, state: Partial<PromptState> = {}) => {
  const [name = "", shift] = key.split("+").reverse();
  return keyActionOf(
    { key: name, shiftKey: shift === "Shift" },
    {
      place: "container",
      listed: true,
      picking: false,
      pressing: false,
      busy: false,
      ...state,
    },
  );
};
const picking = { picking: true };
const next = { type: "pick", step: 1 };
const previous = { type: "pick", step: -1 };

describe("候補が出ているとき", () => {
  test("Tab で選び始め、続けて Tab か ↓ で次へ動く", () => {
    expect(act("Tab")).toEqual(next);
    expect(act("Tab", picking)).toEqual(next);
    expect(act("ArrowDown", picking)).toEqual(next);
  });

  test("選んでいる間は、Shift+Tab か ↑ で前へ動く", () => {
    expect(act("Shift+Tab", picking)).toEqual(previous);
    expect(act("ArrowUp", picking)).toEqual(previous);
  });

  test("選ぶ前の Shift+Tab は、前の部品へ抜ける", () => {
    expect(act("Shift+Tab")).toBeNull();
  });
});

test("候補が出ていないときの Tab は、ほかの部品へ抜ける", () => {
  expect(act("Tab", { listed: false })).toBeNull();
  expect(act("Shift+Tab", { listed: false })).toBeNull();
  expect(act("Tab", { listed: false, busy: true })).toBeNull();
});

test("打って見せている間の Tab は、何もしない", () => {
  const pressing = { listed: false, pressing: true, busy: true };
  expect(act("Tab", pressing)).toEqual({ type: "stay" });
  expect(act("Shift+Tab", pressing)).toEqual({ type: "stay" });
});

test("候補を選んでいないときの ↑↓ は、履歴を動く", () => {
  expect(act("ArrowUp")).toEqual({ type: "history", step: -1 });
  expect(act("ArrowDown")).toEqual({ type: "history", step: 1 });
});

test("claude の入力欄と、演出の間は、↑↓ で履歴を出さない", () => {
  expect(act("ArrowUp", { place: "claude" })).toEqual({ type: "stay" });
  expect(act("ArrowUp", { busy: true })).toEqual({ type: "stay" });
  expect(act("ArrowUp", { place: "claude", ...picking })).toEqual(previous);
});

test("Esc で候補を閉じる。演出の間は受けない", () => {
  expect(act("Escape")).toEqual({ type: "close" });
  expect(act("Escape", { busy: true })).toBeNull();
});

test("ほかのキーは、ブラウザに任せる", () => {
  expect(act("a")).toBeNull();
  expect(act("Enter", picking)).toBeNull();
});
