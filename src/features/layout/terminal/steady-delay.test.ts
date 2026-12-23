// 仕様: SCR-common
import { expect, test } from "vitest";

import { steadyDelay } from "./steady-delay";

test("0.1秒を超えて待つときだけ出す", () => {
  expect(steadyDelay(true, null, 1000)).toBe(100);
});

test("出したら、最短0.3秒は見せる", () => {
  expect(steadyDelay(false, 1000, 1050)).toBe(250);
  expect(steadyDelay(false, 1000, 1300)).toBe(0);
  expect(steadyDelay(false, 1000, 5000)).toBe(0);
});

test("出している間に待つものが替わったら、すぐに替える", () => {
  expect(steadyDelay(true, 1000, 1050)).toBe(0);
});
