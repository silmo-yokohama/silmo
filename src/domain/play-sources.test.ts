// 仕様: SCR-play
// 設計: ARC-layers
import { expect, test } from "vitest";

import { BUGFIX_BRANCHES, filesOnlyOn } from "./branches";
import { listFiles } from "./files";
import { playSource } from "./play-sources";
import { DATA } from "./terminal/fixture";

const playFiles = [
  ...listFiles([], []),
  ...BUGFIX_BRANCHES.flatMap(({ name }) => filesOnlyOn(name)),
].filter(({ path }) => path === null);

test.each(playFiles.map(({ file }) => file))(
  "住所のない %s を開くと、中身が出る",
  (file) => {
    expect(playSource(file, DATA)?.source.trim()).toBeTruthy();
  },
);

test("ブランチ遊びのファイルには、波線を引く問題も付く", () => {
  const { problems } = playSource("undefined.ts", DATA) ?? {};
  expect(problems?.length).toBeGreaterThan(0);
});

test("住所のあるファイルの中身は、持っていない", () => {
  expect(playSource("README.md", DATA)).toBeUndefined();
});
