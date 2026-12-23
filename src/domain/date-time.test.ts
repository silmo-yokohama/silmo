// 仕様: SCR-common
import { expect, test } from "vitest";

import { formatDateTime } from "./date-time";

test("日時は、日本時間で分まで出す。日付もまたぐ", () => {
  expect(formatDateTime("2026-12-23T00:05:59.000Z")).toBe(
    "2026-12-23 09:05 JST",
  );
  expect(formatDateTime("2026-12-31T15:00:00.000Z")).toBe(
    "2027-01-01 00:00 JST",
  );
});
