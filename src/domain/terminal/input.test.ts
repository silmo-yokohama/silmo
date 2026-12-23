// 仕様: SCR-terminal
import { describe, expect, test } from "vitest";

import { DATA } from "./fixture";
import {
  candidates,
  closest,
  complete,
  isEnter,
  oneLine,
  recall,
} from "./input";

const inside = { place: "container", up: true } as const;

describe("候補", () => {
  test.each([
    [
      "コンテナの中",
      inside,
      ["help", "whoami", "works", "projects", "skills", "contact"],
    ],
    [
      "コンテナの外（動いているとき）",
      { place: "host", up: true },
      ["docker compose exec silmo sh", "docker ps", "docker compose down"],
    ],
    [
      "コンテナの外（止めたとき）",
      { place: "host", up: false },
      ["docker compose up -d", "docker ps"],
    ],
  ] as const)("何も打っていないとき、%sで並べるもの", (_, shell, commands) => {
    expect(candidates("", DATA, shell)).toEqual(commands);
    expect(candidates("  ", DATA, shell)).toEqual(commands);
  });

  test("打ち始めたら、前方一致で最大6個。打ち終わったものは出さない", () => {
    expect(candidates("w", DATA, inside)).toEqual([
      "whoami",
      "works",
      "works ec-renewal",
      "works old-tool",
    ]);
    expect(candidates("works", DATA, inside)).toEqual([
      "works ec-renewal",
      "works old-tool",
    ]);
    expect(candidates("c", DATA, inside)).toHaveLength(6);
    expect(candidates("zzz", DATA, inside)).toEqual([]);
    expect(
      candidates("docker compose d", DATA, { place: "host", up: true }),
    ).toEqual(["docker compose down"]);
  });

  test("隠しコマンドと、contact と同じ mail は、候補にも補完にも出さない", () => {
    for (const draft of ["una", "upt", "cat /e", "mai"]) {
      expect(candidates(draft, DATA, inside)).toEqual([]);
      expect(complete(draft, DATA, inside)).toBe(draft);
    }
  });
});

describe("Tab の補完", () => {
  test("1つに決まれば最後まで、いくつかあれば同じ所まで進める", () => {
    expect(complete("proj", DATA, inside)).toBe("projects");
    expect(complete("code wo", DATA, inside)).toBe("code works/");
    expect(complete("works e", DATA, inside)).toBe("works ec-renewal");
    expect(complete("code works/", DATA, inside)).toBe("code works/");
  });

  test("大文字と小文字が違っても、本当の名前にそろえる", () => {
    expect(complete("code read", DATA, inside)).toBe("code README.md");
  });
});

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

describe("もしかして", () => {
  test("2文字まで直せば同じになる、いちばん近いものを選ぶ", () => {
    expect(closest("hepl", ["ls", "help"])).toBe("help");
    expect(closest("helpppp", ["help"])).toBeUndefined();
  });

  test("同じ近さなら、並びが先のもの", () => {
    expect(closest("cot", ["cat", "cut"])).toBe("cat");
    expect(closest("cot", ["cut", "cat"])).toBe("cut");
  });

  test("全部の文字が違うものは出さない", () => {
    expect(closest("xy", ["ls"])).toBeUndefined();
    expect(closest("x", ["ls"])).toBeUndefined();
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
