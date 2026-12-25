// 仕様: 全体
import { expect, test } from "vitest";

import { draggedSize, grabOffset, steppedSize } from "./resize";

/** 左から40、上から500の所にある、幅260、高さ300の箱 */
const box = {
  left: 40,
  right: 300,
  top: 500,
  bottom: 800,
  width: 260,
  height: 300,
};
const at = (clientX: number, clientY: number) => ({ clientX, clientY });

test("つまんだだけでは、大きさが変わらない", () => {
  for (const orientation of ["vertical", "horizontal"] as const) {
    const point = at(303, 497);
    const offset = grabOffset(orientation, point, box);
    expect(draggedSize(orientation, point, offset, box)).toBe(
      orientation === "vertical" ? box.width : box.height,
    );
  }
});

test("ツリーは右へ、ターミナルは上へ引くと大きくなる", () => {
  expect(draggedSize("vertical", at(350, 0), 0, box)).toBe(310);
  expect(draggedSize("horizontal", at(0, 450), 0, box)).toBe(350);
});

test("矢印キーは、境目の動く向きにだけ効く", () => {
  expect(steppedSize("vertical", "ArrowRight", box)).toBeGreaterThan(260);
  expect(steppedSize("vertical", "ArrowLeft", box)).toBeLessThan(260);
  expect(steppedSize("vertical", "ArrowUp", box)).toBeUndefined();
  expect(steppedSize("horizontal", "ArrowUp", box)).toBeGreaterThan(300);
  expect(steppedSize("horizontal", "ArrowDown", box)).toBeLessThan(300);
  expect(steppedSize("horizontal", "Enter", box)).toBeUndefined();
});
