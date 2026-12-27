// 仕様: docs/development/workflow.md#版とリリースノート
// 設計: DAT-changelog
import { expect, test } from "vitest";

import { changelogProblem } from "./changelog.mjs";

const list = (...versions: string[]) =>
  versions.map((version) => ({ version }));

test("更新履歴を変えていなければ、番号を見ない", () => {
  expect(
    changelogProblem(list("2.0.1"), list("2.0.1"), "2.0.5"),
  ).toBeUndefined();
});

test("足した1件が、これから出る版と同じ番号なら通す。間の番号は飛んでよい", () => {
  expect(
    changelogProblem(list("2.0.1"), list("2.0.5", "2.0.1"), "2.0.5"),
  ).toBeUndefined();
});

test("ほかの PR が先に入って番号がずれたら、直す番号を知らせる", () => {
  expect(
    changelogProblem(list("2.0.1"), list("2.0.4", "2.0.1"), "2.0.5"),
  ).toContain("2.0.5 に直す");
});

test("2件足したら、1件にまとめるように知らせる", () => {
  expect(
    changelogProblem(list("2.0.1"), list("2.0.3", "2.0.2", "2.0.1"), "2.0.3"),
  ).toContain("2.0.3 の1件にまとめる");
});

test("ずれた番号をあとから直す PR は通す", () => {
  expect(
    changelogProblem(list("2.0.4", "2.0.1"), list("2.0.5", "2.0.1"), "2.0.6"),
  ).toBeUndefined();
});
