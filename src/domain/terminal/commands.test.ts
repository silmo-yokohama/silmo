// 仕様: SCR-terminal
import { describe, expect, test } from "vitest";

import {
  type CommandContext,
  formatUptime,
  projectStatus,
  runCommand,
} from "./commands";
import { DATA } from "./fixture";
import type { OutputLine, Shell } from "./lines";

const run = (
  input: string,
  shell: Partial<Shell> = {},
  extra: Partial<CommandContext> = {},
) =>
  runCommand(input, {
    data: DATA,
    shell: { place: "container", up: true, ...shell },
    history: [],
    now: new Date("2026-12-22T01:05:00.000Z"),
    motd: "ひとこと",
    ...extra,
  });

const words = (lines: readonly OutputLine[]) =>
  lines.map((line) => ("text" in line ? line.text : "")).join("\n");
const commands = (lines: readonly OutputLine[]) =>
  lines.flatMap((line) => (line.kind === "row" ? [line.command] : []));

describe("ファイルを開くコマンド", () => {
  test.each([
    ["whoami", "README.md"],
    ["skills", "skills.yml"],
    ["learning", "learning.md"],
    ["contact", "CONTACT.md"],
    ['mail -s "案件のご相談" silmo', "CONTACT.md"],
    ["works ec-renewal", "works/ec-renewal.md"],
    ["works 2", "works/old-tool.md"],
    ["projects app", "projects/app.md"],
    ["code skills.yml", "skills.yml"],
    ["code ./works/ec-renewal.md", "works/ec-renewal.md"],
    ["code works/", "works/README.md"],
    ["  code   README.md  ", "README.md"],
  ])("%s で %s を開く", (input, file) => {
    expect(run(input).open).toBe(file);
  });

  test("whoami は、ターミナルにも一言出す", () => {
    expect(words(run("whoami").lines)).toBe("handle: エンジニア");
  });

  test.each([
    "works nothing",
    "works 0",
    "works 3",
    "projects 9",
    "code nothing.md",
    "code",
  ])("%s は開かず、間違いだと出す", (input) => {
    const result = run(input);
    expect(result.open).toBeUndefined();
    expect(result.lines[0]).toMatchObject({ kind: "text", tone: "error" });
  });
});

describe("一覧と中身を出すコマンド", () => {
  test("works は、業務経歴の一覧を、押すと開く行で出す。画面は開かない", () => {
    const result = run("works");
    expect(result.open).toBeUndefined();
    expect(commands(result.lines)).toEqual([
      "works ec-renewal",
      "works old-tool",
    ]);
  });

  test("projects は、STATUS の列をつけて出す", () => {
    const { lines } = run("projects");
    expect(lines[0]).toMatchObject({ kind: "header", label: "STATUS" });
    expect(lines[1]).toMatchObject({
      label: "Up 1 month",
      command: "projects app",
    });
  });

  test("cat は、ファイルを開かずに中身を出す", () => {
    expect(run("cat works/ec-renewal.md")).toEqual({
      lines: [],
      cat: "works/ec-renewal.md",
    });
    for (const input of ["cat", "cat works", "cat nothing"]) {
      expect(run(input).cat).toBeUndefined();
      expect(run(input).lines[0]).toMatchObject({ tone: "error" });
    }
  });

  test("ls は、ツリーと同じ並びで出す。フォルダの名前を付けると、その中を出す", () => {
    expect(commands(run("ls").lines)).toEqual([
      "ls projects",
      "ls works",
      "code README.md",
      "code CONTACT.md",
      "code learning.md",
      "code PRIVACY.md",
      "code skills.yml",
      "code TERMS.md",
    ]);
    expect(run("ls .").lines).toEqual(run("ls").lines);
    expect(commands(run("ls works/").lines)).toEqual([
      "code works/README.md",
      "code works/ec-renewal.md",
      "code works/old-tool.md",
    ]);
    expect(run("ls nothing").lines[0]).toMatchObject({ tone: "error" });
  });

  test("uname -a と cat /etc/os-release は、実際のビルドの版、コミット、最後のデプロイの日時を出す", () => {
    for (const input of ["uname -a", "cat /etc/os-release"]) {
      const shown = words(run(input).lines);
      expect(shown).toContain("2.0.0");
      expect(shown).toContain("abc1234");
      expect(shown).toContain("2026-12-20 09:00 JST");
    }
  });

  test("uptime は、最後のデプロイからの時間を出す", () => {
    expect(words(run("uptime").lines)).toContain("up 2 days, 1:05");
  });

  test("history は、打ったコマンドを古い順に、押すと打てる行で出す", () => {
    const { lines } = run("history", {}, { history: ["help", "works"] });
    expect(commands(lines)).toEqual(["help", "works"]);
    expect(run("history").lines).toHaveLength(1);
  });

  test("help に並ぶ行は、どれも打てるコマンドになっている", () => {
    for (const command of commands(run("help").lines)) {
      expect(words(run(command).lines)).not.toContain("not found");
    }
  });

  test("clear は、中でも外でも画面を消す", () => {
    expect(run("clear")).toEqual({ lines: [], clear: true });
    expect(run("clear", { place: "host" }).clear).toBe(true);
  });
});

describe("打ち間違い", () => {
  test("近いコマンドがあれば「もしかして」で1つ出す。後ろの言葉は残す", () => {
    expect(run("wrks 1").lines.slice(1)).toEqual([
      {
        kind: "row",
        label: "もしかして",
        text: "works 1",
        command: "works 1",
      },
    ]);
  });

  test("近いものがなければ、見つからないとだけ出す", () => {
    expect(run("kubernetes").lines).toEqual([
      { kind: "text", text: "sh: kubernetes: not found", tone: "error" },
    ]);
  });

  test("何も打たなければ、何も出さない", () => {
    expect(run("   ")).toEqual({ lines: [] });
  });
});

describe("外のシェル", () => {
  test("exit で外に出て、docker compose exec で戻る。戻ると、もう一度あいさつを出す", () => {
    expect(run("exit").shell).toEqual({ place: "host" });
    const entered = run("docker compose exec silmo sh", { place: "host" });
    expect(entered.shell).toEqual({ place: "container" });
    expect(entered.lines[0]).toEqual({ kind: "logo" });
    expect(words(entered.lines)).toContain("ひとこと");
  });

  test("止めたコンテナには入れない。up してから入る", () => {
    const down = { place: "host", up: false } as const;
    expect(run("docker compose down", { place: "host" }).shell).toEqual({
      up: false,
    });
    expect(run("docker compose exec silmo sh", down).shell).toBeUndefined();
    expect(run("docker compose up -d", down).shell).toEqual({ up: true });
  });

  test("docker ps は、動いているときだけコンテナを出し、年数は業務経歴から数える", () => {
    expect(words(run("docker ps", { place: "host" }).lines)).toContain(
      "Up 3 years",
    );
    expect(run("docker ps", { place: "host", up: false }).lines).toHaveLength(
      1,
    );
  });

  test("外では中のコマンドは動かず、入り方を出す。止めたあとは、先に立ち上げるように出す", () => {
    const result = run("works 1", { place: "host" });
    expect(result.open).toBeUndefined();
    expect(commands(result.lines)).toEqual(["docker compose exec silmo sh"]);
    expect(
      commands(run("works 1", { place: "host", up: false }).lines),
    ).toEqual(["docker compose up -d"]);
  });
});

describe("外でも動くもの", () => {
  const host = { place: "host" } as const;

  test("history と clear は、外でも動く", () => {
    const { lines } = run("history", host, { history: ["ls"] });
    expect(commands(lines)).toEqual(["ls"]);
    expect(run("clear", host)).toEqual({ lines: [], clear: true });
  });

  test("外で exit を打つと、これより外はないと出し、外にいるまま", () => {
    const result = run("exit", host);
    expect(words(result.lines)).toContain("これより外はありません");
    expect(result.shell).toBeUndefined();
  });

  test("止めたあとにもう一度止めても、止まったまま", () => {
    const result = run("docker compose down", { place: "host", up: false });
    expect(result.shell).toBeUndefined();
    expect(result.lines).toHaveLength(1);
  });

  test.each(["docker compose ps", "docker compose exec silmo bash"])(
    "同じ意味の %s も受ける",
    (command) => {
      expect(words(run(command, host).lines)).not.toContain("not found");
    },
  );
});

describe("個人開発の STATUS", () => {
  const now = new Date("2026-12-22T00:00:00.000Z");
  test.each([
    ["active", "2026-12", undefined, "Up 1 month"],
    ["active", "2026-02", undefined, "Up 11 months"],
    ["active", "2026-01", undefined, "Up 1 year"],
    ["active", "2024-01", undefined, "Up 3 years"],
    ["paused", "2026-11", undefined, "Up 2 months (Paused)"],
    ["paused", "2024-01", "2024-06", "Up 6 months (Paused)"],
    ["archived", "2024-01", "2024-05", "Exited (0)"],
  ] as const)("%s で %s から %s は %s", (status, start, end, shown) => {
    expect(projectStatus({ status, period: { start, end } }, now)).toBe(shown);
  });
});

test.each([
  ["2026-12-22T01:05:30.000Z", "up 0:05"],
  ["2026-12-23T01:00:00.000Z", "up 1 day, 0:00"],
  ["2026-12-22T00:00:00.000Z", "up 0:00"],
])("%s の uptime は %s", (now, shown) => {
  expect(formatUptime("2026-12-22T01:00:00.000Z", new Date(now))).toBe(shown);
});
