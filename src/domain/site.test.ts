// 仕様: SCR-common
// 設計: ARC-guards
import { expect, test } from "vitest";

import { isProduction, toSiteUrl } from "./site";

test("道筋を、silmo.jp の住所にする", () => {
  expect(toSiteUrl("/")).toBe("https://silmo.jp/");
  expect(toSiteUrl("/works/a")).toBe("https://silmo.jp/works/a");
});

test("プレビューと手元は、公開しているサイトとして扱わない", () => {
  expect(isProduction("production")).toBe(true);
  for (const env of ["preview", "development", "", undefined]) {
    expect(isProduction(env), env).toBe(false);
  }
});
