// 設計: DAT-careers, DAT-sandboxes, DAT-profile, ARC-guards
import { expect, test } from "vitest";

import {
  choice,
  choices,
  day,
  group,
  integer,
  mustHave,
  oneOf,
  period,
  rows,
  text,
  webUrl,
  yearMonth,
} from "./fields";

test("空の項目は、どの返り方（項目ごと無い、null、空の配列、中身のないカスタムフィールド）でも「ない」になる", () => {
  for (const empty of [undefined, null, "", []]) {
    expect(text(empty)).toBeUndefined();
    expect(choice(empty)).toBeUndefined();
    expect(choices(empty)).toEqual([]);
    expect(yearMonth(empty)).toBeUndefined();
    expect(day(empty)).toBeUndefined();
    expect(integer(empty, 1, 5)).toBeUndefined();
    expect(webUrl(empty)).toBeUndefined();
    expect(rows(empty)).toEqual([]);
    expect(group(empty)).toEqual({});
  }
  expect(text(group({ fieldId: "story" })["problem"])).toBeUndefined();
});

test("日付は、日本時間に直してから読む。日付として読めない文字は「ない」にする", () => {
  expect(yearMonth("2024-08-31T15:00:00.000Z")).toBe("2024-09");
  expect(day("2026-02-01T00:00:00.000Z")).toBe("2026-02-01");
  expect(day("2026-01-31T15:00:00.000Z")).toBe("2026-02-01");
  expect(yearMonth("近いうち")).toBeUndefined();
});

test("リンクにする住所は、http と https だけを通す", () => {
  expect(webUrl("https://example.com/")).toBe("https://example.com/");
  expect(webUrl("http://example.com/")).toBe("http://example.com/");
  for (const url of [
    "javascript:alert(1)",
    'javascript:open("https://example.com")',
    "data:text/html,a",
    "//example.com",
    "/works",
  ]) {
    expect(webUrl(url)).toBeUndefined();
  }
});

test("文字の前後の空白は落とす。空白だけなら「ない」にする", () => {
  expect(text(" 題\n")).toBe("題");
  expect(text(" \n")).toBeUndefined();
});

test("決まった言葉と、範囲の中の整数だけを通す", () => {
  expect(oneOf(["active", "paused"], "paused")).toBe("paused");
  expect(oneOf(["active", "paused"], "done")).toBeUndefined();
  expect([0, 1, 5, 6, 2.5].map((level) => integer(level, 1, 5))).toEqual([
    undefined,
    1,
    5,
    undefined,
    undefined,
  ]);
});

test("必ず入る項目がなければ、どのデータのどの項目かを挙げて投げる", () => {
  const must = mustHave("careers/a");
  expect(must("title", "題")).toBe("題");
  expect(() => must("title", undefined)).toThrow(/careers\/a の title/);
  expect(() => must("stack", [])).toThrow(/careers\/a の stack/);
});

test("期間は、終わりが始まりより前なら失敗を伝える。同じ月と、終わりのないものは通す", () => {
  const read = (start: string, end?: string) =>
    period("careers/a", { start, end });
  expect(read("2024-04-01", "2024-04-30")).toEqual({
    start: "2024-04",
    end: "2024-04",
  });
  // 日ではなく月で比べる
  expect(read("2024-04-30", "2024-04-01")).toEqual({
    start: "2024-04",
    end: "2024-04",
  });
  expect(read("2024-04-01")).toEqual({ start: "2024-04", end: undefined });
  expect(() => read("2024-04-01", "2024-03-01")).toThrow(
    "careers/a の end が、start より前",
  );
  expect(() => read("", "2024-03-01")).toThrow("careers/a の start がない");
});
