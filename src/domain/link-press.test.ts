// 仕様: SCR-common
// 設計: ARC-pages
import { expect, test } from "vitest";

import { opensInFrame } from "./link-press";

const SITE = "https://silmo.jp";
const press = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
};
const link = { target: "", origin: SITE, search: "", hash: "" };

test("サイトの中のリンクをふつうに押したら、枠がタブで開く", () => {
  expect(opensInFrame(press, link, SITE)).toBe(true);
});

test.each([
  ["真ん中のボタン", { button: 1 }],
  ["Command", { metaKey: true }],
  ["Ctrl", { ctrlKey: true }],
  ["Shift", { shiftKey: true }],
  ["Alt", { altKey: true }],
])("%s を使った押し方は、ブラウザに任せる", (_, change) => {
  expect(opensInFrame({ ...press, ...change }, link, SITE)).toBe(false);
});

test.each([
  ["外のサイト", { origin: "https://example.com" }],
  ["新しいタブで開くと決めたもの", { target: "_blank" }],
  ["ページの中の見出し", { hash: "#a" }],
  ["? の付いた住所", { search: "?a=1" }],
])("%s へのリンクは、ブラウザに任せる", (_, change) => {
  expect(opensInFrame(press, { ...link, ...change }, SITE)).toBe(false);
});
