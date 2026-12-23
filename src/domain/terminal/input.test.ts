// 仕様: SCR-terminal, SCR-play, SCR-settings
import { describe, expect, test } from "vitest";

import { DATA } from "./fixture";
import {
  candidates,
  closest,
  complete,
  interrupt,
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
      ["help", "whoami", "works", "projects", "skills", "contact", "???"],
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

  test("claude の入力欄では、送る文の例と /exit を並べる。シェルのコマンドは出さない", () => {
    const claude = { place: "claude", up: true } as const;
    expect(candidates("", DATA, claude)).toContain("/exit");
    expect(candidates("proj", DATA, claude)).toEqual([]);
    expect(complete("proj", DATA, claude)).toBe("proj");
    expect(complete("/e", DATA, claude)).toBe("/exit");
  });

  test("普段打つコマンドへの返しは、候補にも補完にも出さない", () => {
    for (const draft of ["npm", "vim", "git st", "pyth", "clau", "sudo"]) {
      expect(candidates(draft, DATA, inside)).toEqual([]);
      expect(complete(draft, DATA, inside)).toBe(draft);
    }
    expect(complete("git checkout bugfix/u", DATA, inside)).toBe(
      "git checkout bugfix/undefined",
    );
    expect(complete("git checkout f", DATA, inside)).toBe(
      "git checkout feat/a",
    );
  });

  test("隠しコマンドと、contact と同じ mail は、候補にも補完にも出さない", () => {
    for (const draft of ["una", "upt", "cat /e", "mai"]) {
      expect(candidates(draft, DATA, inside)).toEqual([]);
      expect(complete(draft, DATA, inside)).toBe(draft);
    }
  });
});

describe("Tab の補完", () => {
  test("設定のファイルも、ほかのファイルと同じように補う", () => {
    expect(complete("code set", DATA, inside)).toBe("code settings.json");
  });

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
