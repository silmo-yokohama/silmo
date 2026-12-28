// 仕様: SCR-terminal, SCR-learning, SCR-play, SCR-settings
import { describe, expect, test } from "vitest";

import { formatUptime, projectStatus } from "./commands";
import { commands, DATA, HOST, run, WITHOUT_LEARNING, words } from "./fixture";

const STOPPED = { place: "host", up: false } as const;

describe("ファイルを開くコマンド", () => {
  test.each([
    ["whoami", "README.md"],
    ["skills", "docs/skills.yml"],
    ["learning", "docs/learning.md"],
    ["contact", "docs/CONTACT.md"],
    ["settings", "settings.json"],
    ["code settings.json", "settings.json"],
    ['mail -s "案件のご相談" silmo', "docs/CONTACT.md"],
    ["works ec-renewal", "works/ec-renewal.md"],
    ["works 2", "works/old-tool.md"],
    ["projects app", "projects/app.md"],
    ["code docs/skills.yml", "docs/skills.yml"],
    ["code ./works/ec-renewal.md", "works/ec-renewal.md"],
    ["code works/", "works/README.md"],
    ["  code   README.md  ", "README.md"],
  ])("%s で %s を開く", (input, file) => {
    expect(run(input).open).toBe(file);
  });

  test("数字だけの ID があれば、番号より ID を先に見る", () => {
    const works = DATA.works.map((work, i) =>
      i === 0 ? { ...work, id: "2" } : work,
    );
    const data = { ...DATA, works };
    expect(run("works 2", { data }).open).toBe("works/2.md");
    expect(run("works 1", { data }).open).toBe("works/2.md");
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

describe("学習の記録が1件もないとき", () => {
  const without = (input: string, extra: Parameters<typeof run>[1] = {}) =>
    run(input, { data: WITHOUT_LEARNING, ...extra });

  test("learning は、ないコマンドと同じ返事をする。何も勧めない", () => {
    expect(without("learning")).toEqual({
      lines: [{ kind: "text", text: "sh: learning: not found", tone: "error" }],
    });
    expect(without("learnin")).toEqual({
      lines: [{ kind: "text", text: "sh: learnin: not found", tone: "error" }],
    });
    // 1件でもあれば、打ち間違いに勧める
    expect(commands(run("learnin").lines)).toEqual(["learning"]);
  });

  test("コンテナの外で打っても、中にあるとは言わない", () => {
    expect(words(without("learning", { shell: HOST }).lines)).not.toContain(
      "コンテナの中にあります",
    );
    expect(words(run("learning", { shell: HOST }).lines)).toContain(
      "コンテナの中にあります",
    );
  });

  test("help には、learning だけを出さない", () => {
    const all = commands(run("help").lines);
    expect(all).toContain("learning");
    expect(commands(without("help").lines)).toEqual(
      all.filter((command) => command !== "learning"),
    );
  });

  test("ls、code、cat でも、ないファイルとして扱う", () => {
    expect(commands(without("ls docs").lines)).toEqual(
      commands(run("ls docs").lines).filter(
        (command) => command !== "code docs/learning.md",
      ),
    );
    for (const input of ["code docs/learning.md", "cat docs/learning.md"]) {
      const result = without(input);
      expect(result.open).toBeUndefined();
      expect(result.cat).toBeUndefined();
      expect(words(result.lines)).toContain("No such file or directory");
    }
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
    for (const input of ["cat works", "cat nothing"]) {
      expect(run(input).cat).toBeUndefined();
      expect(run(input).lines[0]).toMatchObject({ tone: "error" });
    }
  });

  test("ls は、ツリーと同じ並びで出す。フォルダの名前を付けると、その中を出す", () => {
    expect(commands(run("ls").lines)).toEqual([
      "ls _script",
      "ls docs",
      "code README.md",
      "code AGENTS.md",
      "code docker-compose.yaml",
      "code Dockerfile",
      "code package.json",
    ]);
    expect(run("ls .").lines).toEqual(run("ls").lines);
    expect(commands(run("ls docs").lines)).toEqual([
      "code docs/CONTACT.md",
      "code docs/learning.md",
      "code docs/PRIVACY.md",
      "code docs/skills.yml",
      "code docs/TERMS.md",
    ]);
    expect(run("ls nothing").lines[0]).toMatchObject({ tone: "error" });
  });

  test("業務経歴と個人開発は、ls には並べず、フォルダの名前を付けると中を出す", () => {
    expect(commands(run("ls projects").lines)).toEqual([
      "code projects/README.md",
      "code projects/app.md",
    ]);
    expect(commands(run("ls works/").lines)).toEqual([
      "code works/README.md",
      "code works/ec-renewal.md",
      "code works/old-tool.md",
    ]);
  });

  test("点で始まるファイルは、ls -a でだけ出す。.nda はここだけに出て、読めない", () => {
    expect(commands(run("ls -a").lines).slice(0, 6)).toEqual([
      "ls _script",
      "ls docs",
      "code README.md",
      "code AGENTS.md",
      "code .gitignore",
      "cat .nda",
    ]);
    expect(run("ls -la").lines).toEqual(run("ls -a").lines);
    expect(commands(run("ls").lines).join()).not.toMatch(/ \./);
    expect(run("cat .nda").cat).toBeUndefined();
    expect(run("cat .nda").lines[0]).toMatchObject({ tone: "error" });
  });

  test("設定は、サイトの中身ではないので、ls と ls -a のどちらにも出さない", () => {
    for (const input of ["ls", "ls -a"]) {
      expect(commands(run(input).lines).join()).not.toContain("settings");
    }
  });

  test("uname -a と cat /etc/os-release は、実際のビルドの版、コミット、最後のデプロイの日時を出す", () => {
    for (const input of ["uname -a", "cat /etc/os-release"]) {
      const shown = words(run(input).lines);
      expect(shown).toContain("2.0.0");
      expect(shown).toContain("abc1234");
      expect(shown).toContain("2026-12-20 09:00 JST");
    }
  });

  test("cat /etc/os-release には、ビルドしたときの実際のブランチも出す", () => {
    expect(words(run("cat /etc/os-release").lines)).toContain("feat/a");
  });

  test("uptime は、最後のデプロイからの時間を出す", () => {
    expect(words(run("uptime").lines)).toContain("up 2 days, 1:05");
  });

  test("history は、打ったコマンドを古い順に、押すと打てる行で出す", () => {
    const { lines } = run("history", { history: ["help", "works"] });
    expect(commands(lines)).toEqual(["help", "works"]);
    expect(run("history").lines).toHaveLength(1);
  });

  test("help の最後に、普段打つコマンドにも返事があることを書く", () => {
    expect(run("help").lines.at(-1)).toMatchObject({
      kind: "text",
      text: expect.stringContaining("普段打つコマンドも"),
    });
  });

  test("help に、settings を並べる", () => {
    expect(commands(run("help").lines)).toContain("settings");
  });

  test("help に、git log と git branch を並べる", () => {
    expect(commands(run("help").lines)).toEqual(
      expect.arrayContaining(["git log", "git branch"]),
    );
  });

  test("help に並ぶ行は、どれも打てるコマンドになっている", () => {
    for (const command of commands(run("help").lines)) {
      expect(words(run(command).lines)).not.toContain("not found");
    }
  });

  test("clear は、中でも外でも画面を消す", () => {
    expect(run("clear")).toEqual({ lines: [], clear: true });
    expect(run("clear", { shell: HOST }).clear).toBe(true);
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
    const entered = run("docker compose exec silmo sh", { shell: HOST });
    expect(entered.shell).toEqual({ place: "container" });
    expect(entered.lines[0]).toEqual({ kind: "logo" });
    expect(words(entered.lines)).toContain("ひとこと");
  });

  test("止めたコンテナには入れない。up してから入る", () => {
    expect(run("docker compose down", { shell: HOST }).shell).toEqual({
      up: false,
    });
    expect(
      run("docker compose exec silmo sh", { shell: STOPPED }).shell,
    ).toBeUndefined();
    expect(run("docker compose up -d", { shell: STOPPED }).shell).toEqual({
      up: true,
    });
  });

  test("docker ps は、動いているときだけコンテナを出し、年数は業務経歴から数える", () => {
    expect(words(run("docker ps", { shell: HOST }).lines)).toContain(
      "Up 3 years",
    );
    expect(run("docker ps", { shell: STOPPED }).lines).toHaveLength(1);
  });

  test("外では中のコマンドは動かず、入り方を出す。止めたあとは、先に立ち上げるように出す", () => {
    const result = run("works 1", { shell: HOST });
    expect(result.open).toBeUndefined();
    expect(commands(result.lines)).toEqual(["docker compose exec silmo sh"]);
    expect(commands(run("works 1", { shell: STOPPED }).lines)).toEqual([
      "docker compose up -d",
    ]);
  });
});

describe("外でも動くもの", () => {
  test("history と clear は、外でも動く", () => {
    const { lines } = run("history", { shell: HOST, history: ["ls"] });
    expect(commands(lines)).toEqual(["ls"]);
    expect(run("clear", { shell: HOST })).toEqual({ lines: [], clear: true });
  });

  test("外で exit を打つと、これより外はないと出し、外にいるまま", () => {
    const result = run("exit", { shell: HOST });
    expect(words(result.lines)).toContain("これより外はありません");
    expect(result.shell).toBeUndefined();
  });

  test("止めたあとにもう一度止めても、止まったまま", () => {
    const result = run("docker compose down", { shell: STOPPED });
    expect(result.shell).toBeUndefined();
    expect(result.lines).toHaveLength(1);
  });

  test.each([
    ["docker ps", "docker compose ps"],
    ["docker ps", "docker ps -a"],
    ["docker ps", "docker container ls"],
    ["docker compose exec silmo sh", "docker compose exec silmo bash"],
    ["docker compose exec silmo sh", "docker compose exec silmo /bin/sh"],
    ["docker compose exec silmo sh", "docker exec -it silmo sh"],
    ["docker compose up -d", "docker-compose up -d"],
    ["docker compose up -d", "docker compose up --detach"],
    ["docker compose down", "docker-compose down"],
  ])("%s と同じ意味の %s も受ける", (command, same) => {
    expect(run(same, { shell: HOST })).toEqual(run(command, { shell: HOST }));
  });

  test("ほかの docker のコマンドには、コンテナの中にあるとは言わず、使えるものを出す", () => {
    const result = run("docker images", { shell: HOST });
    expect(words(result.lines)).not.toContain("コンテナの中にあります");
    expect(words(result.lines)).toContain("使えるのは docker compose exec");
    expect(commands(result.lines)).toEqual(["docker compose exec silmo sh"]);
  });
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
