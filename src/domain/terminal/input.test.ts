// 仕様: SCR-terminal, SCR-play
import { describe, expect, test } from "vitest";

import { interrupt, isEnter, oneLine, recall } from "./input";

describe("↑↓ の履歴", () => {
  const history = ["ls", "works"];

  test("↑ で新しい順に遡り、一番古い所で止まる", () => {
    const first = recall(history, undefined, "cat", -1);
    expect(first).toEqual({
      recalled: { index: 1, draft: "cat" },
      text: "works",
    });
    const second = recall(history, first!.recalled, first!.text, -1);
    expect(second?.text).toBe("ls");
    expect(recall(history, second!.recalled, "ls", -1)).toBeUndefined();
  });

  test("↓ で戻りきると、打ちかけの文字に戻る。履歴を見ていないときの ↓ は何もしない", () => {
    expect(recall(history, { index: 1, draft: "cat" }, "works", 1)).toEqual({
      recalled: undefined,
      text: "cat",
    });
    expect(recall(history, undefined, "cat", 1)).toBeUndefined();
    expect(recall([], undefined, "cat", -1)).toBeUndefined();
  });
});

describe("打つ欄に入った改行", () => {
  test("カーソルより前の改行を取ったら、その分だけカーソルも前にずらす", () => {
    expect(oneLine("cat\r\n README.md\n", 6)).toEqual({
      text: "cat README.md",
      caret: 4,
    });
  });

  test("カーソルより後ろの改行では、カーソルを動かさない", () => {
    expect(oneLine("ls\npwd", 1)).toEqual({ text: "lspwd", caret: 1 });
  });

  test("改行が入る打ち方だけを Enter とみなし、改行の入った貼り付けは分ける", () => {
    expect(isEnter({ inputType: "insertLineBreak" })).toBe(true);
    expect(isEnter({ inputType: "insertFromPaste" })).toBe(false);
    expect(isEnter({ inputType: "insertCompositionText" })).toBe(false);
  });
});

describe("Ctrl+C", () => {
  const still = {
    playing: false,
    busy: false,
    place: "container",
    draft: "",
    elsewhere: false,
    hidden: false,
    repeated: false,
    composing: false,
    selected: false,
    field: null,
  } as const;
  const caret = { start: 2, end: 2 };

  test("流れているものがあれば、止めるだけ。どこを見ていても止まる", () => {
    const playing = { ...still, playing: true, busy: true };
    expect(interrupt(playing)).toBe("stop");
    expect(interrupt({ ...playing, place: "claude", draft: "文" })).toBe(
      "stop",
    );
    expect(
      interrupt({ ...playing, elsewhere: true, hidden: true, field: caret }),
    ).toBe("stop");
  });

  test.each([
    ["画面の文字を選んでいる間", { selected: true }],
    ["欄の文字を選んでいる間", { field: { start: 0, end: 2 } }],
    ["選んでいるか分からない欄", { field: { start: null, end: null } }],
    ["日本語の変換中", { composing: true }],
  ])("%sは、流れていても止めない", (_, extra) => {
    expect(interrupt({ ...still, playing: true, ...extra })).toBeUndefined();
  });

  test("claude では、打ちかけの文があれば消し、なければシェルに戻る", () => {
    const claude = { ...still, place: "claude", field: caret } as const;
    expect(interrupt({ ...claude, draft: "文" })).toBe("erase");
    expect(interrupt(claude)).toBe("exit");
  });

  test.each([
    ["ほかの入力欄に打っている間", { elsewhere: true }],
    ["ターミナルを隠している間", { hidden: true }],
    ["押しっぱなしのとき", { repeated: true }],
    ["打てない間", { busy: true }],
  ])("%sは、打ちかけの文を消さず、シェルにも戻さない", (_, extra) => {
    const claude = { ...still, place: "claude", ...extra } as const;
    expect(interrupt(claude)).toBeUndefined();
    expect(interrupt({ ...claude, draft: "文" })).toBeUndefined();
  });

  test("シェルで何も流れていなければ、何もしない", () => {
    expect(interrupt({ ...still, draft: "ls" })).toBeUndefined();
  });
});
