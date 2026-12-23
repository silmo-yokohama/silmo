// 仕様: SCR-settings
import { expect, test } from "vitest";

import { fromSavedPosition, toSavedPosition } from "./scroll-position";

test("1.5倍で300px 送った所は、1倍に戻すと200px、2倍にすると400px になる", () => {
  const saved = toSavedPosition(300, 1.5);
  expect(fromSavedPosition(saved, 1)).toBe(200);
  expect(fromSavedPosition(saved, 2)).toBe(400);
});

test("倍率が変わらなければ、同じ位置に戻す", () => {
  expect(fromSavedPosition(toSavedPosition(120, 1), 1)).toBe(120);
});

test("初めて出すものは、一番上から始める", () => {
  expect(fromSavedPosition(undefined, 1.5)).toBe(0);
});
