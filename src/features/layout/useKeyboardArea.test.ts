// 仕様: SCR-common
import { expect, test } from "vitest";

import { areaAboveKeyboard } from "./useKeyboardArea";

test("150px 以上縮んだら、キーボードが出たとみなして、見えている範囲を返す", () => {
  expect(
    areaAboveKeyboard(800, { offsetTop: 20, height: 650, scale: 1 }),
  ).toEqual({ top: 20, height: 650 });
});

test("149px までの縮みは、住所のバーの出入りとみなす", () => {
  expect(
    areaAboveKeyboard(800, { offsetTop: 0, height: 651, scale: 1 }),
  ).toBeNull();
});

test("指で2倍に拡大しただけなら、出たとみなさない", () => {
  expect(
    areaAboveKeyboard(800, { offsetTop: 0, height: 400, scale: 2 }),
  ).toBeNull();
});

test("2倍に拡大していても、キーボードが出たら分かる", () => {
  expect(
    areaAboveKeyboard(800, { offsetTop: 100, height: 250, scale: 2 }),
  ).toEqual({ top: 100, height: 250 });
});
