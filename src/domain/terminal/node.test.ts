// 仕様: SCR-play
import { expect, test } from "vitest";

import { commands, HOST, run, words } from "./fixture";

test.each([
  "node soreppoi.ts",
  "node _script/soreppoi.py",
  "./soreppoi.ts",
  "soreppoi.ts",
  "python _script/soreppoi.py",
  "python3 soreppoi.ts",
])("%s は動かさず、「もしかして」で正しい形を出す", (input) => {
  const { lines, play } = run(input);
  expect(play).toBeUndefined();
  expect(commands(lines)).toEqual(["node _script/soreppoi.ts"]);
});

test("ないファイルなら、動かせるものの一覧を案内する", () => {
  const { lines } = run("node nothing.ts");
  expect(words(lines)).toContain("Cannot find module 'nothing.ts'");
  expect(commands(lines)).toEqual(["ls _script"]);
});

test("ファイルを付けなければ、対話モードは開かず、動かせるものの一覧を案内する", () => {
  const { lines } = run("node");
  expect(words(lines)).toContain("対話モードは開きません");
  expect(commands(lines)).toEqual(["ls _script"]);
});

test.each(["python", "python3"])("%s は、入っていないと返す", (name) => {
  for (const input of [name, `${name} nothing.py`]) {
    const { lines } = run(input);
    expect(words(lines)).toContain(`sh: ${name}: not found`);
    expect(commands(lines)).toEqual(["ls _script"]);
  }
});

test("コンテナの外では、python が中にあるとは言わない", () => {
  const input = "python _script/soreppoi.py";
  const { lines } = run(input, { shell: HOST });
  expect(words(lines)).toContain("command not found: python");
  expect(words(lines)).not.toContain("コンテナの中にあります");
});

test("拡張子のない言葉は、スクリプトの名前と同じでも、ファイルとして扱わない", () => {
  expect(commands(run("neko").lines)).not.toContain("node _script/neko.ts");
});
