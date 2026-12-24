// 仕様: SCR-project
// 設計: DAT-mechanism
import { expect, test } from "vitest";

import { projectMechanism } from "./mechanism";

test("仕組みの説明のある個人開発は、動く順に返す", () => {
  const titles = projectMechanism("dev-automation").map(({ title }) => title);
  expect(titles).toEqual([
    "書く前に、共通のガイドラインを読む",
    "PRを出すと、レビューと検査が動く",
    "担当を分けてレビューし、指摘を疑う",
    "機械で分かることは、機械で確かめる",
    "直して、マージして、公開する",
    "手順と決まりを直すと、全部のアプリに届く",
  ]);
});

test("仕組みの説明のない個人開発には、何も返さない", () => {
  expect(projectMechanism("no-mechanism")).toEqual([]);
  // JavaScript のオブジェクトに初めからある名前を、ID と取り違えない
  expect(projectMechanism("constructor")).toEqual([]);
});
