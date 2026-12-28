// 仕様: SCR-contact
// 設計: ARC-api
import { expect, test } from "vitest";

import { maxDuration } from "@/app/api/contact/route";
import { TIMEOUT } from "@/features/contact/send-contact";

test("画面が待つ上限は、サーバーが止まるまでの時間より長くする。先にあきらめて送り直すと、同じ問い合わせが2件残ることがあるため", () => {
  expect(TIMEOUT).toBeGreaterThan(maxDuration * 1000);
});
