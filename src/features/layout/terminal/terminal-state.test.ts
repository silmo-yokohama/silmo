// 仕様: SCR-terminal, SCR-play
import { describe, expect, test } from "vitest";

import { bootSteps } from "@/domain/terminal/boot";
import { type Step, text } from "@/domain/terminal/lines";

import {
  INITIAL_STATE,
  type TerminalAction,
  terminalReducer,
  type TerminalState,
} from "./terminal-state";

const play = (...actions: TerminalAction[]) =>
  actions.reduce(terminalReducer, INITIAL_STATE);
const inputs = ({ lines }: TerminalState) =>
  lines.flatMap(({ line }) => (line.kind === "input" ? [line.text] : []));

const steps = bootSteps(new Date("2026-12-22T00:00:00"));
const booted: TerminalAction = {
  type: "booted",
  lines: [
    ...steps.flatMap((step) => ("line" in step ? [step.line] : [])),
    { kind: "logo" },
  ],
};
const opened = (file: string): TerminalAction => ({ type: "opened", file });
const ran = (command: string, open?: string): TerminalAction => ({
  type: "ran",
  command,
  result: { lines: [], ...(open && { open }) },
  target: "README.md",
});

describe("起動演出", () => {
  const flowing = steps.map((step): TerminalAction => ({ type: "step", step }));

  test("最後まで流しても、途中でスキップしても、同じ画面から始まる", () => {
    const skipped = play(booted);
    expect(play(...flowing, booted)).toEqual(skipped);
    expect(play(...flowing.slice(0, 10), booted)).toEqual(skipped);
  });

  test("流れている間に開いたファイルの行と、ほかの機能が足した行は、済んだあとに出す", () => {
    const during = play(opened("skills.yml"), {
      type: "printed",
      lines: [text("足した行")],
    });
    expect(during.lines).toEqual([]);
    const after = terminalReducer(during, booted);
    expect(after.lines.slice(-2).map(({ line }) => line)).toEqual([
      { kind: "input", place: "container", text: "code skills.yml" },
      text("足した行"),
    ]);
    expect(after.held).toEqual([]);
  });
});

test("ほかの機能が足すコマンドの行は、今いるシェルで打ったように見せる", () => {
  const command: TerminalAction = {
    type: "printed",
    lines: [{ kind: "command", text: "mail" }],
  };
  const left: TerminalAction = {
    type: "ran",
    command: "exit",
    result: { lines: [], shell: { place: "host" } },
    target: "README.md",
  };
  const last = ({ lines }: TerminalState) => lines.at(-1)?.line;
  expect(last(play(booted, command))).toEqual({
    kind: "input",
    place: "container",
    text: "mail",
  });
  expect(last(play(booted, left, command))).toMatchObject({ place: "host" });
});

describe("ツリーとの連動", () => {
  test("コマンドのほかで開くと、code を打った行が出る", () => {
    expect(inputs(play(booted, opened("skills.yml"))).at(-1)).toBe(
      "code skills.yml",
    );
  });

  test("コマンドで開いたときは、打った行だけが残る", () => {
    const state = play(
      booted,
      ran("skills", "skills.yml"),
      opened("skills.yml"),
    );
    expect(inputs(state).at(-1)).toBe("skills");
  });

  test("もう開いているファイルをコマンドで開いても、次にほかで開いた行は出る", () => {
    const state = play(
      booted,
      ran("whoami", "README.md"),
      opened("skills.yml"),
      opened("README.md"),
    );
    expect(inputs(state).slice(-3)).toEqual([
      "whoami",
      "code skills.yml",
      "code README.md",
    ]);
  });

  test("コンテナの外にいるときは、外のプロンプトに出す", () => {
    const exit: TerminalAction = {
      type: "ran",
      command: "exit",
      result: { lines: [], shell: { place: "host" } },
      target: "README.md",
    };
    expect(play(booted, exit, opened("skills.yml")).lines.at(-1)?.line).toEqual(
      { kind: "input", place: "host", text: "code skills.yml" },
    );
  });
});

describe("cat で読んでいるファイル", () => {
  const reading = (file: string): TerminalAction => ({ type: "reading", file });
  const read = (file: string): TerminalAction => ({
    type: "read",
    file,
    lines: [text(file)],
  });

  test("続けて読んでいる間は、先に終わったほうだけを外す", () => {
    const both = play(booted, reading("a.md"), reading("b.md"));
    const one = terminalReducer(both, read("b.md"));
    expect(one.reading).toEqual(["a.md"]);
    expect(one.lines.at(-1)?.line).toEqual(text("b.md"));
    expect(terminalReducer(one, read("a.md")).reading).toEqual([]);
  });

  test("同じファイルを2回読んでいたら、1つずつ外す", () => {
    const twice = play(booted, reading("a.md"), reading("a.md"), read("a.md"));
    expect(twice.reading).toEqual(["a.md"]);
  });
});

describe("打ったコマンド", () => {
  test("打って見せている途中でほかのファイルが開いたら、途中の文字は消える", () => {
    const typing: TerminalAction = {
      type: "step",
      step: { after: 0, typing: "ski" },
    };
    expect(play(booted, typing, opened("TERMS.md")).typing).toBe("");
    // 起動演出の間は、演出の続きなので残す
    expect(play(typing, opened("TERMS.md")).typing).toBe("ski");
  });

  test("clear は行を全部消すが、履歴は残す", () => {
    const state = play(booted, {
      type: "ran",
      command: "clear",
      result: { lines: [], clear: true },
      target: "README.md",
    });
    expect(state.lines).toEqual([]);
    expect(state.history).toEqual(["clear"]);
  });

  test("同じコマンドを続けて打っても、履歴には1つだけ残す。空の行は残さない", () => {
    const state = play(booted, ran("ls"), ran("ls"), ran(""), ran("help"));
    expect(state.history).toEqual(["ls", "help"]);
  });

  test("自動で打っている途中の文字は、動かすと消える", () => {
    const typing: TerminalAction = {
      type: "step",
      step: { after: 0, typing: "l" },
    };
    expect(play(booted, typing).typing).toBe("l");
    expect(play(booted, typing, ran("ls")).typing).toBe("");
  });
});

describe("スクリプトと claude の返事", () => {
  const flow: Step[] = [
    { after: 0, line: text("1行目") },
    { after: 0, typing: "jjj" },
    { after: 0, line: text("2行目") },
  ];
  const script: TerminalAction = {
    type: "ran",
    command: "python a.py",
    result: { lines: [], play: { name: "a.py", steps: flow } },
    target: "README.md",
  };
  const step = (index: number): TerminalAction => ({
    type: "step",
    step: flow[index]!,
  });
  const claude: TerminalAction = {
    type: "ran",
    command: "claude",
    result: { lines: [], shell: { place: "claude" } },
    target: "README.md",
  };
  const chat: TerminalAction = {
    type: "ran",
    command: "文",
    result: {
      lines: [],
      play: {
        name: "claude",
        steps: [
          { after: 0, thinking: "Pondering…" },
          { after: 0, line: text("エラー") },
        ],
      },
    },
    target: "README.md",
  };
  const words = ({ lines }: TerminalState) =>
    lines.map(({ line }) => ("text" in line ? line.text : ""));

  test("途中まで流れてから残りを一度に出しても、同じ行は二度出ない", () => {
    const state = play(booted, script, step(0), step(1), { type: "played" });
    expect(words(state).slice(-2)).toEqual(["1行目", "2行目"]);
    expect(state).toMatchObject({ playing: null, played: "a.py", typing: "" });
  });

  test("止めると、残りの行は出さない", () => {
    const stop: TerminalAction = { type: "played", stopped: true };
    const state = play(booted, script, step(0), step(1), stop);
    expect(words(state).slice(-3)).toEqual([
      "1行目",
      "^C",
      "KeyboardInterrupt",
    ]);
    expect(state).toMatchObject({ playing: null, typing: "" });
    // 二度止めても、何も足さない
    expect(terminalReducer(state, stop)).toEqual(state);
  });

  test("流れている間に開いたファイルの行は、終わってから出す", () => {
    const during = play(booted, script, step(0), opened("skills.yml"));
    expect(inputs(during).at(-1)).toBe("python a.py");
    const after = terminalReducer(during, { type: "played" });
    expect(inputs(after).at(-1)).toBe("code skills.yml");
  });

  test("claude の間は、開いたファイルの行を出さず、送った文を履歴に残さない", () => {
    const state = play(booted, claude, chat, opened("skills.yml"), {
      type: "played",
    });
    expect(inputs(state).slice(-2)).toEqual(["claude", "文"]);
    expect(words(state).at(-1)).toBe("エラー");
    expect(state.history).toEqual(["claude"]);
  });

  test("claude が考えている間に足された行は、エラーのあとに、シェルで打ったように出す", () => {
    const mail: TerminalAction = {
      type: "printed",
      lines: [{ kind: "command", text: "mail" }],
    };
    const during = play(booted, claude, chat, mail);
    expect(inputs(during).at(-1)).toBe("文");
    const { lines } = terminalReducer(during, { type: "played" });
    expect(lines.slice(-2).map(({ line }) => line)).toEqual([
      text("エラー"),
      { kind: "input", place: "container", text: "mail" },
    ]);
  });

  test("流れている間に読み終わった cat の中身も、終わってから出す", () => {
    const during = play(
      booted,
      { type: "reading", file: "a.md" },
      script,
      step(0),
      { type: "read", file: "a.md", lines: [text("中身")] },
    );
    expect(during.reading).toEqual([]);
    expect(words(during).at(-1)).toBe("1行目");
    expect(words(terminalReducer(during, { type: "played" })).at(-1)).toBe(
      "中身",
    );
  });

  test("claude の考え中の言葉を出し、止めたら ^C だけを残す。終わったことは、行の読み上げに任せる", () => {
    const thinking = play(booted, claude, chat, {
      type: "step",
      step: { after: 0, thinking: "Pondering…" },
    });
    expect(thinking.thinking).toBe("Pondering…");
    const stopped = terminalReducer(thinking, {
      type: "played",
      stopped: true,
    });
    expect(words(stopped).slice(-2)).toEqual(["文", "^C"]);
    expect(stopped).toMatchObject({ thinking: "", played: null });
  });

  test("猫が打っている途中にファイルを開いても、打っている文字は消えない", () => {
    const state = play(booted, script, step(0), step(1), opened("skills.yml"));
    expect(state.typing).toBe("jjj");
  });
});
