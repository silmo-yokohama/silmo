// 仕様: SCR-terminal
import { describe, expect, test } from "vitest";

import { bootSteps } from "@/domain/terminal/boot";
import { text } from "@/domain/terminal/lines";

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
