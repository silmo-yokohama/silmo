// 仕様: SCR-project
// 設計: DAT-mechanism
import { expect, test } from "vitest";

import { projectMechanism } from "./mechanism";

test("仕組みの説明のある個人開発は、動く順に返す", () => {
  const titles = projectMechanism("dev-automation").map(({ title }) => title);
  expect(titles.at(0)).toBe("書く前に、共通のガイドラインを読む");
  expect(titles.at(-1)).toBe("共通の所を直すと、全部のアプリに届く");
});

test("仕組みの説明のない個人開発には、何も返さない", () => {
  expect(projectMechanism("no-mechanism")).toEqual([]);
  // JavaScript のオブジェクトに初めからある名前を、ID と取り違えない
  expect(projectMechanism("constructor")).toEqual([]);
});
