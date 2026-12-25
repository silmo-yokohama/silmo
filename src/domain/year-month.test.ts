// 仕様: SCR-work, SCR-skills
// 設計: DAT-careers
import { expect, test } from "vitest";

import { formatPeriod, toDay, toMonthIndex, toYearMonth } from "./year-month";

test("日時は、日本時間に直してから月と日を読む", () => {
  // microCMS の「日付指定のみ」は、世界標準時の0時で届く
  expect(toYearMonth(new Date("2024-09-01T00:00:00.000Z"))).toBe("2024-09");
  // 時刻の付いた項目は、日本の0時が、世界標準時では前の日の15時になる
  expect(toYearMonth(new Date("2024-08-31T15:00:00.000Z"))).toBe("2024-09");
  expect(toYearMonth(new Date("2024-08-31T14:59:59.999Z"))).toBe("2024-08");
  expect(toYearMonth(new Date("2026-12-31T15:00:00.000Z"))).toBe("2027-01");
  expect(toDay(new Date("2026-01-31T15:00:00.000Z"))).toBe("2026-02-01");
});

test("期間は年月まで出し、終わりがなければ「現在」と出す", () => {
  expect(formatPeriod({ start: "2024-04", end: "2025-03" })).toBe(
    "2024-04 → 2025-03",
  );
  expect(formatPeriod({ start: "2024-04", end: undefined })).toBe(
    "2024-04 → 現在",
  );
});

test("続いていないものは、終わりがなくても「現在」と出さず、始まりの月だけにする", () => {
  expect(formatPeriod({ start: "2024-04", end: undefined }, false)).toBe(
    "2024-04",
  );
  expect(formatPeriod({ start: "2024-04", end: "2025-03" }, false)).toBe(
    "2024-04 → 2025-03",
  );
});

test("月の数は、年をまたいでも1ずつ増える", () => {
  expect(toMonthIndex("2025-01") - toMonthIndex("2024-12")).toBe(1);
  expect(() => toMonthIndex("2025-00")).toThrow("年月の形が違います");
});
