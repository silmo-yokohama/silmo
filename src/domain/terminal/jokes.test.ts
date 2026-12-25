// 仕様: SCR-play
import { describe, expect, test } from "vitest";

import { commands, HOST, run, words } from "./fixture";
import { RANDOM_COMMANDS } from "./jokes";

/** 仕様書の「コマンドへの返し」に並ぶもの */
const LISTED = [
  ["git status", "git commit", "git push", "git pull", "git blame"],
  ["git switch bugfix/final", "npm run dev", "pnpm i", "yarn add", "docker ps"],
  ["make", "node", "python", "python3", "./_script/neko.ts"],
  ["vim", "vi", "nano", "emacs", ":q", ":q!", ":wq"],
  ["ping", "curl", "wget", "sudo ls", "rm -rf /", "kill 1", "killall silmo"],
  ["cd ..", "pwd", "echo a", "date", "man silmo", "top", "cat .nda", "cat"],
  ["sl", "fortune", "silmo", "sudo make me a sandwich"],
].flat();

test("??? は、どちらのスクリプトも混ぜる", () => {
  expect(RANDOM_COMMANDS).toEqual(
    expect.arrayContaining([
      "node _script/soreppoi.ts",
      "node _script/neko.ts",
    ]),
  );
});

describe("普段打つコマンドへの返し", () => {
  test.each([...new Set([...LISTED, ...RANDOM_COMMANDS])])(
    "%s に返事がある。ファイルは開かないので、住所も変わらない",
    (input) => {
      const { lines, play, open } = run(input);
      expect(lines.length + (play?.steps.length ?? 0)).toBeGreaterThan(0);
      // 知らないコマンドのときは、1行目で見つからないと言う。docker と python は、中にないことを返事にしている
      const [first = ""] = words(lines).split("\n");
      if (!/^(docker|python)/.test(input))
        expect(first).not.toMatch(/not found$/);
      expect(open).toBeUndefined();
    },
  );

  test.each([
    ["date", "4年目"],
    ["npm install", "added 3 years"],
    ["rm -rf /", "3年分"],
    ["npm run dev", "silmo@3.0.0"],
  ])("%s の年数は、業務経歴から数える", (input, years) => {
    expect(words(run(input).lines)).toContain(years);
  });

  test("git status の年数は、フリーランスになった年から数える", () => {
    expect(words(run("git status").lines)).toContain("by 5 years");
  });

  test.each(["npm ci", "yarn", "pnpm i"])("%s は、install と同じ", (input) => {
    expect(words(run(input).lines)).toContain("added 3 years");
  });

  test("ping は、オプションを飛ばして相手の名前を出す", () => {
    const first = (input: string) => words(run(input).lines).split("\n")[0];
    expect(first("ping -c 4 example.com")).toContain("PING example.com ");
    expect(first("ping")).toContain("PING silmo ");
  });

  test("fortune は、ひとことを出す", () => {
    expect(words(run("fortune").lines)).toBe("ひとこと");
  });

  test("ファイルの名前のない cat では、猫が出る", () => {
    expect(words(run("cat").lines)).toContain("きなこ");
  });

  test("silmo と打つと、コンテナの中か外かに合わせて返す", () => {
    expect(words(run("silmo").lines)).toContain("このコンテナそのもの");
    expect(words(run("silmo", { shell: HOST }).lines)).toContain(
      "コンテナの中にいます",
    );
  });

  test("隠しコマンド sudo hire silmo は、お問い合わせを開く", () => {
    expect(run("sudo hire silmo").open).toBe("docs/CONTACT.md");
  });

  test("押せる行は、どれも動くコマンドになっている", () => {
    const next = LISTED.flatMap((input) => commands(run(input).lines));
    expect(next.length).toBeGreaterThan(0);
    for (const command of next) {
      expect(words(run(command).lines)).not.toContain("not found");
    }
  });
});
