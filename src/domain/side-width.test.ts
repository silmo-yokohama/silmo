// 仕様: SCR-common
import { expect, test } from "vitest";

import { limitSideWidth, SIDE_WIDTH } from "./side-width";

test("最初の幅は300px", () => {
  expect(SIDE_WIDTH.initial).toBe(300);
});

test.each([
  [159, 160],
  [160, 160],
  [300, 300],
  [480, 480],
  [481, 480],
])("%ipx まで動かすと、%ipx になる", (width, expected) => {
  expect(limitSideWidth(width, 1280)).toBe(expected);
});

test("画面の幅の半分より広くはしない", () => {
  expect(limitSideWidth(480, 800)).toBe(400);
  expect(limitSideWidth(400, 800)).toBe(400);
});
