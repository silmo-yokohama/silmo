// 仕様: SCR-terminal
import { expect, test } from "vitest";

import { closest } from "./closest";

test("2文字まで直せば同じになる、いちばん近いものを選ぶ", () => {
  expect(closest("hepl", ["ls", "help"])).toBe("help");
  expect(closest("helpppp", ["help"])).toBeUndefined();
});

test("同じ近さなら、並びが先のもの", () => {
  expect(closest("cot", ["cat", "cut"])).toBe("cat");
  expect(closest("cot", ["cut", "cat"])).toBe("cut");
});

test("全部の文字が違うものは出さない", () => {
  expect(closest("xy", ["ls"])).toBeUndefined();
  expect(closest("x", ["ls"])).toBeUndefined();
});
