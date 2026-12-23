// 仕様: SCR-terminal, SCR-play
import { describe, expect, test } from "vitest";

import { BUGFIX_BRANCHES, filesOnlyOn } from "../branches";
import { DATA, run as runShell, words } from "./fixture";
import type { OutputLine } from "./lines";

/** `branch` に切り替えているときに打つ */
const run = (input: string, branch = DATA.branch) =>
  runShell(input, {
    data: { ...DATA, branch, files: [...DATA.files, ...filesOnlyOn(branch)] },
  });
const commands = (lines: readonly OutputLine[]) =>
  lines.flatMap((line) => ("command" in line ? [line.command] : []));
const rows = (lines: readonly OutputLine[]) =>
  lines.filter((line) => line.kind === "row");

test("git log は、業務経歴を線つきのコミットログで出す", () => {
  const { lines, open } = run("git log");
  const graph = lines.find((line) => line.kind === "graph");
  const ids = graph?.rows.flatMap((row) =>
    row.kind === "commit" ? [row.work.id] : [],
  );
  expect(ids).toEqual(["ec-renewal", "old-tool"]);
  expect(open).toBeUndefined();
});

test("ログに出る案件のブランチに切り替えようとすると、その業務経歴を開く", () => {
  const result = run("git checkout work/old-tool");
  expect(result.open).toBe("works/old-tool.md");
  expect(result.branch).toBeUndefined();
});

describe("ブランチ遊び", () => {
  const bugfix = BUGFIX_BRANCHES[0]!.name;
  const added = BUGFIX_BRANCHES[0]!.files[0]!.file;

  test("git branch は、いまのブランチに印を付け、押すと切り替わる行で出す", () => {
    const branches = rows(run("git branch", bugfix).lines);
    expect(branches.map(({ command }) => command)).toEqual([
      "git checkout feat/a",
      ...BUGFIX_BRANCHES.map(({ name }) => `git checkout ${name}`),
    ]);
    expect(
      branches.filter(({ label }) => label === "*").map(({ text }) => text),
    ).toEqual([bugfix]);
  });

  test.each(["git checkout", "git switch"])(
    "%s で切り替え、増えたファイルを出す",
    (command) => {
      const result = run(`${command} ${bugfix}`);
      expect(result.branch).toBe(bugfix);
      expect(rows(result.lines).map((row) => row.command)).toEqual([
        `code ${added}`,
      ]);
      expect(result.open).toBeUndefined();
    },
  );

  test("増えたファイルは、切り替えている間だけ開ける", () => {
    expect(run(`code ${added}`, bugfix).open).toBe(added);
    expect(run(`code ${added}`).open).toBeUndefined();
  });

  test("main と打つと、ビルドしたときの実際のブランチに戻る", () => {
    expect(run("git checkout main", bugfix).branch).toBe("feat/a");
    expect(run("git checkout main").branch).toBeUndefined();
  });

  test("名前を付けなければ一覧を出し、オプションは読み飛ばす", () => {
    expect(run("git checkout").lines).toEqual(run("git branch").lines);
    expect(run(`git switch -f ${bugfix}`).branch).toBe(bugfix);
  });

  test("ないブランチには切り替えない", () => {
    const result = run("git checkout another-life");
    expect(result.branch).toBeUndefined();
    expect(result.lines[0]).toMatchObject({ tone: "error" });
  });

  test("git status は、ダミーのブランチでは増えたファイルを、直していないものとして出す", () => {
    const { lines } = run("git status", bugfix);
    expect(lines).toContainEqual(
      expect.objectContaining({
        tone: "error",
        text: expect.stringContaining(added),
      }),
    );
    expect(words(run("git status").lines)).toContain("nothing to commit");
  });

  test("git commit も、ダミーのブランチでは、直していないものが残っていると返す", () => {
    expect(run("git commit", bugfix).lines).toEqual(
      run("git status", bugfix).lines,
    );
    expect(words(run("git commit").lines)).toContain("nothing to commit");
  });
});

test("git の後ろの打ち間違いも「もしかして」で出す。後ろの言葉は残す", () => {
  expect(commands(run("git lgo").lines)).toEqual(["git log"]);
  expect(commands(run("git chekout bugfix/final").lines)).toEqual([
    "git checkout bugfix/final",
  ]);
  expect(commands(run("git pul").lines)).toEqual(["git pull"]);
  expect(commands(run("git swich main").lines)).toEqual(["git switch main"]);
  expect(commands(run("git zzz").lines)).toEqual([]);
});

test.each(["-f", "--force", "--force-with-lease"])(
  "git push %s は断る",
  (option) => {
    expect(run(`git push ${option}`).lines[0]).toMatchObject({ tone: "error" });
    expect(run("git push").lines[0]).not.toHaveProperty("tone");
  },
);
