// 仕様: SCR-common
// 設計: DAT-careers
import { expect, test } from "vitest";

import { CAREER_IDS, careerIdOf } from "./career-ids";

test("対応表の今の ID は、英小文字、数字、ハイフンだけで、重ならない", () => {
  const ids = Object.values(CAREER_IDS);
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test("対応表にあるコンテンツ ID は、今の ID にする", () => {
  for (const [before, now] of Object.entries(CAREER_IDS))
    expect(careerIdOf(before)).toBe(now);
});

test("対応表にないコンテンツ ID は、そのまま使う", () => {
  expect(careerIdOf("new-career")).toBe("new-career");
  // JavaScript のオブジェクトに初めからある名前を、対応表の ID と取り違えない
  expect(careerIdOf("constructor")).toBe("constructor");
});

test("今の ID は、もう一度通しても変わらない", () => {
  for (const now of Object.values(CAREER_IDS))
    expect(careerIdOf(now)).toBe(now);
});
