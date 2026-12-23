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

/** 置いた点を `#`、ない所を `.` にして、左上から見せる */
const show = (layer: Layer, width: number, height: number) =>
  Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => (layer.at(x, y) ? "#" : ".")).join(
      "",
    ),
  );

test("丸は、上下左右の端が1点だけ飛び出さず、4つの角が同じ形になる", () => {
  expect(show(new Layer().ellipse(0, 0, 6, 6, "red"), 6, 6)).toEqual([
    "..##..",
    ".####.",
    "######",
    "######",
    ".####.",
    "..##..",
  ]);
});

test("折れ線は両端の点を含み、太さは線に直角の向きに付く", () => {
  const across = new Layer().line(
    [
      [0, 1],
      [4, 1],
    ],
    "red",
    3,
  );
  const down = new Layer().line(
    [
      [1, 0],
      [1, 2],
      [3, 2],
    ],
    "red",
  );

  expect(show(across, 5, 4)).toEqual(["#####", "#####", "#####", "....."]);
  expect(show(down, 4, 3)).toEqual([".#..", ".#..", ".###"]);
});

test("多角形は、頂点と、いちばん下の横の辺まで塗る", () => {
  const triangle = new Layer().polygon(
    [
      [2, 0],
      [4, 2],
      [0, 2],
    ],
    "red",
  );

  expect(show(triangle, 5, 3)).toEqual(["..#..", ".###.", "#####"]);
});

test("陰は、置いてある点だけに、1つおきに付く", () => {
  const layer = new Layer().rect(0, 0, 3, 1, "red").dither(0, 0, 5, 1, "blue");

  expect([0, 1, 2, 4].map((x) => layer.at(x, 0))).toEqual([
    "#3f7fd0",
    "#e2543f",
    "#3f7fd0",
    undefined,
  ]);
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
