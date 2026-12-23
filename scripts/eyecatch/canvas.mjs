// 仕様: SCR-works
// 設計: DAT-eyecatch
// アイキャッチの絵を、点の1つずつまで決めて描く道具
import { crc32, deflateSync } from "node:zlib";

/** 絵の大きさ（点の数） */
export const WIDTH = 128;
export const HEIGHT = 72;

/** 絵で使う色。どの絵も同じ色から選ぶと、並べたときに調子がそろう */
const COLORS = {
  night: "#0d0d24",
  floor: "#15163a",
  star: "#1e2150",
  black: "#050510",
  teal: "#00a08a",
  tealDark: "#007566",
  tealLight: "#4fd1b8",
  amber: "#f6a81c",
  amberDark: "#c67a10",
  amberLight: "#ffd56b",
  skin: "#eab08a",
  skinDark: "#c98a66",
  gray: "#6b7086",
  grayDark: "#3c3f58",
  grayLight: "#a3a8ba",
  white: "#f2efe0",
  whiteDark: "#cfd3dd",
  red: "#e2543f",
  redDark: "#a93328",
  blue: "#3f7fd0",
  blueDark: "#28549a",
  blueLight: "#8fc3f5",
  brown: "#a8703c",
  brownDark: "#7a4c26",
  green: "#5dbb63",
  greenDark: "#36803f",
  purple: "#8a63c9",
  purpleDark: "#5d3f96",
};

/** `clear` は、置いた点を取って透明に戻す @typedef {keyof typeof COLORS | "clear" | `#${string}`} Color */
/** @typedef {readonly [x: number, y: number]} Point */

const inside = (/** @type {number} */ x, /** @type {number} */ y) =>
  x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT;

/** 1枚の透明な紙。形を順に置き、つなげて書ける */
export class Layer {
  /** 点の色。左上から右へ、上から下へ並べる。置いていない点は `undefined` @type {(string | undefined)[]} */
  dots = Array(WIDTH * HEIGHT).fill(undefined);

  /** @param {number} x @param {number} y */
  at(x, y) {
    return inside(x, y) ? this.dots[y * WIDTH + x] : undefined;
  }

  /** 点を1つ置く。紙の外は捨てる @param {number} x @param {number} y @param {Color} color */
  dot(x, y, color) {
    if (inside(x, y))
      this.dots[y * WIDTH + x] =
        color === "clear"
          ? undefined
          : (COLORS[/** @type {keyof typeof COLORS} */ (color)] ?? color);
    return this;
  }

  /** @param {readonly Point[]} points @param {Color} color */
  dotsAt(points, color) {
    for (const [x, y] of points) this.dot(x, y, color);
    return this;
  }

  /** 塗った四角 @param {number} x @param {number} y @param {number} width @param {number} height @param {Color} color */
  rect(x, y, width, height, color) {
    for (let j = y; j < y + height; j++)
      for (let i = x; i < x + width; i++) this.dot(i, j, color);
    return this;
  }

  /** 線だけの四角 @param {number} x @param {number} y @param {number} width @param {number} height @param {Color} color */
  frame(x, y, width, height, color) {
    return this.rect(x, y, width, 1, color)
      .rect(x, y + height - 1, width, 1, color)
      .rect(x, y, 1, height, color)
      .rect(x + width - 1, y, 1, height, color);
  }

  /** 塗った丸。直径をわずかに小さく見て、上下左右の端が1点だけ飛び出すのを減らす @param {number} x @param {number} y @param {number} width @param {number} height @param {Color} color */
  ellipse(x, y, width, height, color) {
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width; i++) {
        const dx = (2 * i + 1 - width) / (width - 0.2);
        const dy = (2 * j + 1 - height) / (height - 0.2);
        if (dx * dx + dy * dy <= 1) this.dot(x + i, y + j, color);
      }
    return this;
  }

  /** 折れ線。太さは、線に直角の向きで見た点の数 @param {readonly Point[]} points @param {Color} color @param {number} [thickness] */
  line(points, color, thickness = 1) {
    for (const [index, to] of points.entries()) {
      const from = points[index - 1];
      if (!from) continue;
      const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
      const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
      // 横に長い線は縦に、縦に長い線は横に太らせる。斜めの分だけ長くする
      const run = Math.round((thickness * Math.hypot(dx, dy)) / steps);
      const size = thickness === 1 ? 1 : Math.max(run, 1);
      const flat = Math.abs(dx) >= Math.abs(dy);
      const move = (/** @type {number} */ length, /** @type {number} */ step) =>
        Math.sign(length) * Math.round((Math.abs(length) * step) / steps);
      for (let step = 0; step <= steps; step++) {
        const x = from[0] + move(dx, step);
        const y = from[1] + move(dy, step);
        const offset = (size - 1) >> 1;
        if (flat) this.rect(x, y - offset, 1, size, color);
        else this.rect(x - offset, y, size, 1, color);
      }
    }
    return this;
  }

  /** 塗った多角形 @param {readonly Point[]} points @param {Color} color */
  polygon(points, color) {
    for (let y = 0; y < HEIGHT; y++) {
      const crossings = points
        .flatMap(([x1, y1], index) => {
          const [x2, y2] = points[(index + 1) % points.length] ?? [x1, y1];
          return y1 <= y !== y2 <= y
            ? [x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)]
            : [];
        })
        .sort((a, b) => a - b);
      for (let i = 0; i + 1 < crossings.length; i += 2)
        for (
          let x = Math.ceil((crossings[i] ?? 0) - 0.5);
          x <= Math.floor((crossings[i + 1] ?? 0) + 0.5);
          x++
        )
          this.dot(x, y, color);
    }
    // 上の計算は下の端の点を数えないので、頂点と、横にまっすぐな辺を足す
    for (const [index, point] of points.entries()) {
      const next = points[(index + 1) % points.length] ?? point;
      this.line([point, next[1] === point[1] ? next : point], color);
    }
    return this;
  }

  /** 置いてある点だけを、1つおきなどに塗り替えて陰にする @param {number} x @param {number} y @param {number} width @param {number} height @param {Color} color @param {number} [every] */
  dither(x, y, width, height, color, every = 2) {
    for (let j = y; j < y + height; j++)
      for (let i = x; i < x + width; i++)
        if ((i + j) % every === 0 && this.at(i, j)) this.dot(i, j, color);
    return this;
  }

  /** 紙を重ねる。`outline` なら、置いた形のまわりを黒い線で囲む @param {Layer} layer @param {{ outline?: boolean }} [options] */
  add(layer, { outline = true } = {}) {
    for (let y = 0; y < HEIGHT; y++)
      for (let x = 0; x < WIDTH; x++) {
        const color = layer.at(x, y);
        if (color) this.dot(x, y, /** @type {Color} */ (color));
        else if (outline && NEIGHBORS.some(([i, j]) => layer.at(x + i, y + j)))
          this.dot(x, y, "black");
      }
    return this;
  }
}

/** @type {readonly Point[]} */
const NEIGHBORS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

const SIGNATURE = Buffer.from("89504e470d0a1a0a", "hex");

/** PNG の1つのまとまり。長さ、名前、中身、検査の値の順 @param {string} name @param {Buffer} body */
function chunk(name, body) {
  const named = Buffer.concat([Buffer.from(name, "latin1"), body]);
  const ends = Buffer.alloc(8);
  ends.writeUInt32BE(body.length, 0);
  ends.writeUInt32BE(crc32(named), 4);
  return Buffer.concat([ends.subarray(0, 4), named, ends.subarray(4)]);
}

/** 描いた絵を PNG にする。点を置いていない所は黒になる @param {Layer} picture */
export function toPng(picture) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(WIDTH, 0);
  header.writeUInt32BE(HEIGHT, 4);
  // 1色8ビットの RGB
  header.set([8, 2], 8);
  const rows = Array.from({ length: HEIGHT }, (_, y) =>
    Buffer.concat([
      Buffer.from([0]),
      ...Array.from({ length: WIDTH }, (_, x) =>
        Buffer.from((picture.at(x, y) ?? COLORS.black).slice(1), "hex"),
      ),
    ]),
  );
  return Buffer.concat([
    SIGNATURE,
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(rows), { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
