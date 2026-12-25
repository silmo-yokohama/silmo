// 仕様: SCR-play
// 設計: ARC-layers
import { expect, test } from "vitest";

import { BUGFIX_BRANCHES, filesOnlyOn } from "./branches";
import { FILES, listFiles } from "./files";
import { playSource } from "./play-sources";
import { DATA } from "./terminal/fixture";

const playFiles = [
  ...listFiles([], [], true),
  ...BUGFIX_BRANCHES.flatMap(({ name }) => filesOnlyOn(name)),
].filter(
  // 設定の中身は、見る人ごとに違うので、ここには持っていない
  ({ file, path }) => path === null && file !== FILES.settings,
);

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
