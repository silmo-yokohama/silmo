// 仕様: docs/development/workflow.md#版とリリースノート
// 設計: DAT-changelog
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import { CHANGELOG } from "@/data/changelog";
import { releaseNote } from "@/domain/changelog";

const run = (...args: string[]) =>
  spawnSync(
    process.execPath,
    [fileURLToPath(new URL("release-note.mjs", import.meta.url)), ...args],
    { encoding: "utf8" },
  );

test("番号を渡した版の、リリースノートの本文を出す", () => {
  const [latest] = CHANGELOG;
  if (!latest) throw new Error("更新履歴が空");
  const { status, stdout } = run(latest.version);
  expect(status).toBe(0);
  expect(stdout).toBe(releaseNote(latest));
});

test("ない版なら、本文を出さずに失敗し、ある版を知らせる", () => {
  const { status, stdout, stderr } = run("0.0.0");
  expect(status).toBe(1);
  expect(stdout).toBe("");
  expect(stderr).toContain(CHANGELOG[0]?.version);
});
