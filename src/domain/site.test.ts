// 仕様: SCR-common
import { expect, test } from "vitest";

import { toSiteUrl } from "./site";

test("道筋を、silmo.jp の住所にする", () => {
  expect(toSiteUrl("/")).toBe("https://silmo.jp/");
  expect(toSiteUrl("/works/a")).toBe("https://silmo.jp/works/a");
});
