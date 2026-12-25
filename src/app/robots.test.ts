// 仕様: SCR-common
import { expect, test } from "vitest";

import robots from "./robots";

test("全部のページを読んでよいことと、sitemap の住所を伝える", () => {
  expect(robots()).toEqual({
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://silmo.jp/sitemap.xml",
  });
});
