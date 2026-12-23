// 仕様: SCR-works
// 設計: DAT-eyecatch
import { inflateSync } from "node:zlib";
import { expect, test } from "vitest";

import { HEIGHT, Layer, toPng, WIDTH } from "./canvas.mjs";
import { PICTURES } from "./pictures.mjs";

/** PNG から、1点の色を読む */
function pixelOf(png: Buffer, x: number, y: number) {
  const start = png.indexOf("IDAT") + 4;
  const length = png.readUInt32BE(start - 8);
  const rows = inflateSync(png.subarray(start, start + length));
  const offset = y * (WIDTH * 3 + 1) + 1 + x * 3;
  return `#${rows.subarray(offset, offset + 3).toString("hex")}`;
}

test("PNG は横128、縦72で、置いた点の色がそのまま入る", () => {
  const png = toPng(new Layer().dot(127, 71, "#ff0000").dot(3, 2, "white"));

  expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(png.readUInt32BE(16)).toBe(128);
  expect(png.readUInt32BE(20)).toBe(72);
  expect(pixelOf(png, 127, 71)).toBe("#ff0000");
  expect(pixelOf(png, 3, 2)).toBe("#f2efe0");
});

test("紙の外に置いた点は捨てる", () => {
  const layer = new Layer().rect(-2, -2, 3, 3, "red").dot(WIDTH, HEIGHT, "red");

  expect(layer.dots.filter(Boolean)).toHaveLength(1);
  expect(layer.at(0, 0)).toBe("#e2543f");
  expect(layer.at(-1, 0)).toBeUndefined();
});

test("重ねた形は、上下左右の1点だけを黒い線で囲む。囲まないこともできる", () => {
  const dot = new Layer().dot(5, 5, "red");
  const outlined = new Layer().add(dot);
  const plain = new Layer().add(dot, { outline: false });

  expect(outlined.at(4, 5)).toBe("#050510");
  expect(outlined.at(4, 4)).toBeUndefined();
  expect(plain.at(4, 5)).toBeUndefined();
});

test("透明に戻した所は、下の紙が見える", () => {
  const ring = new Layer().rect(0, 0, 5, 5, "red").rect(1, 1, 3, 3, "clear");
  const picture = new Layer().rect(0, 0, 9, 9, "blue").add(ring);

  expect(picture.at(2, 2)).toBe("#3f7fd0");
});

test("どの絵も、全部の点が埋まっている", () => {
  for (const [name, draw] of Object.entries(PICTURES))
    expect(draw().dots.filter(Boolean), name).toHaveLength(WIDTH * HEIGHT);
});
