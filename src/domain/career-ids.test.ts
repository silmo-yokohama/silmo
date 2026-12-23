// 仕様: SCR-common
// 設計: DAT-careers
import { expect, test } from "vitest";

import { CAREER_IDS } from "./career-ids";

test("対応表の今の ID は、英小文字、数字、ハイフンだけで、重ならない", () => {
  const ids = Object.values(CAREER_IDS);
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
});
