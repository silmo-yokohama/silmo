// 仕様: SCR-terminal
import { expect, test } from "vitest";

import { keepsFollowing } from "./useFollowBottom";

const box = (scrollTop: number, clientHeight = 100) => ({
  scrollTop,
  clientHeight,
  scrollHeight: 500,
});

test("上に遡ったら付いていくのをやめ、一番下まで戻したら、また付いていく", () => {
  expect(keepsFollowing(true, 400, box(300))).toBe(false);
  expect(keepsFollowing(false, 300, box(350))).toBe(false);
  expect(keepsFollowing(false, 350, box(400))).toBe(true);
});

test("パネルが続けて縮んで下とのずれが開いても、付いていくのをやめない", () => {
  expect(keepsFollowing(true, 400, box(420, 40))).toBe(true);
});
