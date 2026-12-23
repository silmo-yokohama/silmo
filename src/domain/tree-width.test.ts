// 仕様: SCR-common
import { expect, test } from "vitest";

import { limitTreeWidth, TREE_WIDTH } from "./tree-width";

test("最初の幅は260px", () => {
  expect(TREE_WIDTH.initial).toBe(260);
});

test.each([
  [159, 160],
  [160, 160],
  [300, 300],
  [480, 480],
  [481, 480],
])("%ipx まで動かすと、%ipx になる", (width, expected) => {
  expect(limitTreeWidth(width, 1280)).toBe(expected);
});

test("画面の幅の半分より広くはしない", () => {
  expect(limitTreeWidth(480, 800)).toBe(400);
  expect(limitTreeWidth(400, 800)).toBe(400);
});
