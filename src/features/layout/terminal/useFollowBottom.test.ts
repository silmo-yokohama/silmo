// 仕様: SCR-terminal
import { expect, test } from "vitest";

import { keepsFollowing } from "./useFollowBottom";

const box = (scrollTop: number, clientHeight = 100, scrollHeight = 500) => ({
  scrollTop,
  clientHeight,
  scrollHeight,
});

test("上に遡ったら付いていくのをやめ、一番下まで戻したら、また付いていく", () => {
  expect(keepsFollowing(true, box(400), box(300))).toBe(false);
  expect(keepsFollowing(false, box(300), box(350))).toBe(false);
  expect(keepsFollowing(false, box(350), box(400))).toBe(true);
});

test("パネルが続けて縮んで下とのずれが開いても、付いていくのをやめない", () => {
  expect(keepsFollowing(true, box(400), box(420, 40))).toBe(true);
});

test("文字が小さくなって位置が上へ直されても、付いていくのをやめない", () => {
  expect(keepsFollowing(true, box(400), box(260, 100, 390))).toBe(true);
  expect(keepsFollowing(true, box(400), box(360, 120))).toBe(true);
});

test("上に遡ったまま文字の大きさや箱の高さが変わっても、一番下へ戻さない", () => {
  expect(keepsFollowing(false, box(300), box(200, 100, 390))).toBe(false);
  expect(keepsFollowing(false, box(300), box(300, 120))).toBe(false);
});

test("行が増え続けている間に上へ遡ったら、付いていくのをやめる", () => {
  expect(keepsFollowing(true, box(400), box(350, 100, 520))).toBe(false);
});
