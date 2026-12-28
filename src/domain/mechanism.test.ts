// 仕様: SCR-project
// 設計: DAT-mechanism
import { expect, test } from "vitest";

import { MECHANISM_IDS, projectMechanism } from "./mechanism";

// 見出しを重ねないわけは、mechanism.ts の Step にある
test.each(MECHANISM_IDS)(
  "%s の説明は、どの段にも見出しと文があり、見出しは重ならない",
  (id) => {
    const steps = projectMechanism(id);
    expect(steps.length).toBeGreaterThan(0);
    for (const { title, text } of steps) {
      expect(title.trim()).not.toBe("");
      expect(text.trim(), title).not.toBe("");
    }
    expect(new Set(steps.map(({ title }) => title)).size).toBe(steps.length);
  },
);

test("仕組みの説明のある個人開発は、動く順に返す", () => {
  const titles = projectMechanism("dev-automation").map(({ title }) => title);
  expect(titles).toEqual([
    "書く前に共通のガイドラインを読む",
    "PRを出すとレビューと検査が動く",
    "5人の担当とまとめ役でレビューする",
    "反証役が指摘を疑う",
    "機械で分かることは機械で確かめる",
    "直してマージして公開する",
    "手順と決まりを直すと全部のアプリに届く",
  ]);
});

test("仕組みの説明のない個人開発には、何も返さない", () => {
  expect(projectMechanism("no-mechanism")).toEqual([]);
  // JavaScript のオブジェクトに初めからある名前を、ID と取り違えない
  expect(projectMechanism("constructor")).toEqual([]);
});
