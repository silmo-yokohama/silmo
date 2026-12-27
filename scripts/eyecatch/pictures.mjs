// 仕様: SCR-works
// 設計: DAT-eyecatch
// アイキャッチの絵。名前は public/images/ からの場所（拡張子なし）。客先の画面、ロゴ、商品は描かない
import { HEIGHT, Layer, WIDTH } from "./canvas.mjs";

/** @typedef {import("./canvas.mjs").Color} Color */

/** 夜の背景。床と、まばらな星を置く @param {{ floor?: number; seed: number; stars?: boolean }} options */
function night({ floor = HEIGHT, seed, stars = true }) {
  const sky = new Layer()
    .rect(0, 0, WIDTH, HEIGHT, "night")
    .rect(0, floor, WIDTH, HEIGHT - floor, "floor")
    .dither(0, floor, WIDTH, 2, "night");
  if (!stars) return sky;
  // 何度描いても同じ所に星が出るように、乱数の元を決める
  let state = BigInt(seed * 7919);
  const random = (/** @type {number} */ max) => {
    state = (state * 1103515245n + 12345n) & 0x7fffffffn;
    return Number(state >> 8n) % max;
  };
  for (let i = 0; i < 16; i++)
    sky.dot(random(WIDTH), random(floor - 4), "star");
  return sky;
}

/** 横から見た、どこの物でもない車 @param {Layer} layer @param {number} x @param {number} y @param {Color} color @param {Color} dark @param {Color} light */
function car(layer, x, y, color, dark, light) {
  layer
    .rect(x + 1, y + 8, 38, 7, color)
    .rect(x, y + 10, 40, 5, color)
    .polygon(
      [
        [x + 8, y + 8],
        [x + 14, y + 1],
        [x + 27, y + 1],
        [x + 33, y + 8],
      ],
      color,
    )
    .polygon(
      [
        [x + 11, y + 7],
        [x + 15, y + 3],
        [x + 19, y + 3],
        [x + 19, y + 7],
      ],
      "blueLight",
    )
    .polygon(
      [
        [x + 21, y + 7],
        [x + 21, y + 3],
        [x + 26, y + 3],
        [x + 30, y + 7],
      ],
      "blueLight",
    )
    .rect(x, y + 13, 40, 2, dark)
    .rect(x + 2, y + 9, 30, 1, light)
    .rect(x + 37, y + 10, 3, 2, "amberLight")
    .rect(x, y + 10, 2, 2, "red");
  for (const wheel of [x + 6, x + 27])
    layer
      .ellipse(wheel, y + 11, 8, 8, "grayDark")
      .ellipse(wheel + 2, y + 13, 4, 4, "grayLight");
  return layer;
}

/** 画面と、それを支える台 @param {number} x @param {number} y @param {number} width @param {number} height @param {Color} screen */
function monitor(x, y, width, height, screen) {
  const center = x + Math.floor(width / 2);
  return new Layer()
    .rect(x, y, width, height, "gray")
    .rect(x + 1, y + 1, width - 2, 1, "grayLight")
    .rect(x + 2, y + 2, width - 4, height - 5, screen)
    .rect(x, y + height - 2, width, 2, "grayDark")
    .rect(center - 4, y + height, 8, 4, "grayDark")
    .rect(center - 9, y + height + 4, 18, 2, "gray");
}

/** 地図に立てる印 @param {Layer} layer @param {number} x @param {number} y @param {Color} color @param {Color} dark */
const pin = (layer, x, y, color, dark) =>
  layer
    .ellipse(x - 4, y - 11, 9, 9, color)
    .polygon(
      [
        [x - 3, y - 4],
        [x + 3, y - 4],
        [x, y],
      ],
      color,
    )
    .ellipse(x - 1, y - 8, 3, 3, "white")
    .dotsAt(
      [
        [x + 3, y - 6],
        [x + 3, y - 5],
        [x + 2, y - 4],
      ],
      dark,
    );

/** 家から病院までの道のり */
function agentSupportTool() {
  const map = new Layer().rect(0, 0, WIDTH, HEIGHT, "#0b3a3a");
  for (const [y, height] of /** @type {const} */ ([
    [0, 18],
    [24, 20],
    [50, 22],
  ]))
    for (const [x, width] of /** @type {const} */ ([
      [0, 22],
      [28, 30],
      [64, 26],
      [96, 32],
    ]))
      map.rect(x, y, width, height, "#12544f").rect(x, y, width, 1, "#1b6b63");
  map
    .polygon(
      [
        [64, 24],
        [90, 24],
        [90, 44],
        [64, 44],
      ],
      "greenDark",
    )
    .dither(64, 24, 26, 20, "#2b6a35", 3)
    .polygon(
      [
        [108, 72],
        [128, 54],
        [128, 72],
      ],
      "blueDark",
    );
  for (const y of [21, 47])
    for (let x = 1; x < WIDTH; x += 6) map.rect(x, y, 3, 1, "#2c8178");

  const trees = new Layer();
  for (const [x, y] of /** @type {const} */ ([
    [68, 28],
    [75, 36],
    [83, 29],
    [82, 38],
  ]))
    trees.ellipse(x, y, 6, 6, "green").dotsAt(
      [
        [x + 1, y + 1],
        [x + 2, y + 1],
      ],
      "#a5e08a",
    );

  const route = new Layer()
    .line(
      [
        [20, 47],
        [61, 47],
        [61, 21],
        [102, 21],
      ],
      "amber",
      3,
    )
    .line(
      [
        [20, 46],
        [60, 46],
        [60, 20],
        [102, 20],
      ],
      "amberLight",
    );

  const house = new Layer()
    .rect(6, 42, 17, 13, "white")
    .polygon(
      [
        [3, 42],
        [14, 32],
        [25, 42],
      ],
      "red",
    )
    .rect(12, 47, 5, 8, "brown")
    .rect(7, 45, 3, 4, "blueLight")
    .rect(6, 53, 17, 2, "whiteDark");

  const hospital = new Layer()
    .rect(95, 8, 27, 25, "white")
    .rect(95, 8, 27, 3, "blue")
    .rect(95, 31, 27, 2, "whiteDark");
  for (const x of [98, 104, 111, 117])
    for (const y of [20, 26]) hospital.rect(x, y, 3, 3, "blueLight");
  hospital
    .rect(112, 14, 7, 3, "teal")
    .rect(114, 12, 3, 7, "teal")
    .rect(106, 26, 5, 7, "gray");

  const pins = pin(
    pin(new Layer(), 14, 30, "amber", "amberDark"),
    102,
    17,
    "red",
    "redDark",
  );
  return map.add(trees).add(route).add(house).add(hospital).add(pins);
}

/** 棚の品物と、買い物かご */
function ecOperation() {
  const shelf = new Layer()
    .rect(10, 8, 78, 3, "brown")
    .rect(10, 11, 78, 1, "brownDark")
    .rect(10, 33, 78, 3, "brown")
    .rect(10, 36, 78, 1, "brownDark")
    .rect(8, 5, 3, 52, "brownDark")
    .rect(87, 5, 3, 52, "brownDark");

  const goods = new Layer();
  /** @param {number} x @param {number} height @param {Color} color @param {Color} dark @param {Color} cap */
  const bottle = (x, height, color, dark, cap) =>
    goods
      .rect(x, 33 - height, 8, height, color)
      .rect(x + 6, 33 - height, 2, height, dark)
      .rect(x + 2, 29 - height, 4, 4, cap)
      .rect(x + 1, 37 - height, 5, 5, "white")
      .rect(x + 1, 34 - height, 1, height - 2, "whiteDark");
  bottle(15, 15, "teal", "tealDark", "whiteDark");
  bottle(26, 12, "white", "whiteDark", "amber");
  bottle(37, 15, "teal", "tealDark", "whiteDark");
  goods
    .rect(49, 25, 13, 8, "purple")
    .rect(49, 25, 13, 2, "purpleDark")
    .rect(52, 28, 7, 2, "white");
  bottle(66, 13, "amber", "amberDark", "whiteDark");
  bottle(77, 10, "white", "whiteDark", "teal");

  const boxes = new Layer()
    .rect(14, 45, 16, 12, "brown")
    .rect(14, 45, 16, 1, "amberDark")
    .rect(20, 45, 4, 5, "amberLight")
    .rect(34, 48, 14, 9, "brown")
    .rect(39, 48, 4, 4, "amberLight");

  const picked = new Layer()
    .rect(72, 30, 10, 12, "amber")
    .rect(80, 30, 2, 12, "amberDark")
    .rect(75, 26, 4, 4, "whiteDark")
    .rect(73, 34, 6, 4, "white")
    .rect(86, 33, 14, 9, "red")
    .rect(92, 33, 2, 9, "amberLight")
    .rect(86, 37, 14, 1, "amberLight")
    .rect(90, 31, 6, 2, "amberLight");

  const cart = new Layer()
    .line(
      [
        [58, 37],
        [64, 37],
        [70, 57],
        [104, 57],
      ],
      "grayLight",
      2,
    )
    .polygon(
      [
        [65, 41],
        [111, 41],
        [105, 54],
        [69, 54],
      ],
      "gray",
    );
  for (let x = 69; x < 109; x += 5)
    cart.line(
      [
        [x, 42],
        [x - Math.floor((x - 88) / 8), 53],
      ],
      "whiteDark",
    );
  for (const y of [45, 49])
    cart.line(
      [
        [67, y],
        [109, y],
      ],
      "whiteDark",
    );
  for (const x of [70, 97])
    cart.ellipse(x, 59, 7, 7, "grayLight").ellipse(x + 2, 61, 3, 3, "grayDark");

  return night({ floor: 57, seed: 3 })
    .add(shelf)
    .add(goods)
    .add(boxes)
    .add(picked)
    .add(cart);
}

/** 2台の車を、数の大きさの丸で比べる */
function specSimulator() {
  const picture = night({ floor: 56, seed: 5 });
  for (const y of [10, 20, 30])
    for (let x = 12; x < 118; x += 4) picture.rect(x, y, 2, 1, "star");

  const teal = /** @type {const} */ (["teal", "tealDark", "tealLight"]);
  const amber = /** @type {const} */ (["amber", "amberDark", "amberLight"]);
  for (const [x, y, size, [color, dark, light]] of /** @type {const} */ ([
    [16, 16, 14, teal],
    [36, 6, 9, teal],
    [47, 17, 17, teal],
    [70, 4, 19, amber],
    [94, 15, 11, amber],
    [107, 5, 8, amber],
  ])) {
    const half = Math.floor(size / 2);
    const shine = Math.max(2, Math.floor(size / 4));
    picture.add(
      new Layer()
        .ellipse(x, y, size, size, color)
        .dither(x + half, y + half, half + 1, half + 1, dark)
        .ellipse(x + 2, y + 2, shine, shine, light),
    );
  }

  const stands = new Layer();
  for (const x of [10, 70])
    stands.rect(x, 58, 48, 5, "grayDark").rect(x, 58, 48, 1, "gray");
  const versus = new Layer();
  for (const [row, dots] of [
    "x.x.xxx",
    "x.x.x..",
    "x.x.xxx",
    "x.x...x",
    ".x..xxx",
  ].entries())
    for (const [column, dot] of [...dots].entries())
      if (dot === "x") versus.dot(60 + column, 46 + row, "white");
  return picture
    .add(stands)
    .add(car(new Layer(), 14, 39, ...teal))
    .add(car(new Layer(), 74, 39, ...amber))
    .add(versus);
}

/** 海の向こうへ、タブレットを届ける */
function salesSupportApp() {
  const globe = new Layer()
    .ellipse(8, 6, 54, 54, "blue")
    .polygon(
      [
        [17, 17],
        [28, 11],
        [36, 14],
        [33, 22],
        [26, 25],
        [24, 33],
        [17, 30],
        [13, 24],
      ],
      "green",
    )
    .polygon(
      [
        [26, 37],
        [34, 38],
        [35, 46],
        [29, 55],
        [25, 47],
      ],
      "green",
    )
    .polygon(
      [
        [43, 15],
        [53, 19],
        [58, 28],
        [54, 35],
        [47, 30],
        [41, 31],
        [39, 22],
      ],
      "green",
    )
    .polygon(
      [
        [42, 38],
        [50, 37],
        [51, 45],
        [45, 49],
      ],
      "green",
    );
  // 左上から光が当たっているように、右下のふちだけを陰にする
  for (let y = 0; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++)
      if ((x - 28) ** 2 + (y - 26) ** 2 > 28 ** 2)
        globe.dither(x, y, 1, 1, "blueDark");
  globe.ellipse(17, 12, 6, 4, "blueLight");

  const path = new Layer();
  for (let i = 0; i <= 12; i += 2) {
    const t = i / 13;
    path.rect(
      Math.floor(30 + t * 60),
      Math.floor(20 - Math.sin(t * Math.PI) * 14 + t * 10),
      2,
      2,
      "amberLight",
    );
  }

  const tablet = new Layer()
    .rect(68, 22, 54, 38, "grayDark")
    .rect(69, 22, 52, 1, "grayLight")
    .rect(71, 25, 48, 32, "white")
    .rect(71, 25, 48, 6, "teal")
    .rect(73, 27, 12, 2, "white")
    .rect(73, 50, 20, 2, "whiteDark")
    .rect(73, 53, 14, 2, "whiteDark")
    .rect(103, 50, 14, 5, "amber");

  return night({ floor: 60, seed: 7 })
    .add(globe)
    .add(path)
    .add(pin(new Layer(), 29, 26, "red", "redDark"))
    .add(tablet)
    .add(car(new Layer(), 75, 31, "red", "redDark", "#ff8f78"));
}

/** 透かしの入った画面と、錠前 */
function internalPortal() {
  const screen = monitor(14, 5, 82, 52, "white")
    .rect(16, 7, 78, 7, "blueDark")
    .rect(19, 9, 12, 3, "white")
    .rect(19, 17, 40, 17, "blueLight")
    .rect(19, 28, 40, 6, "gray")
    .rect(62, 17, 29, 3, "gray")
    .rect(62, 22, 25, 2, "whiteDark")
    .rect(62, 26, 29, 2, "whiteDark")
    .rect(62, 30, 20, 2, "whiteDark");
  for (const x of [70, 77, 84]) screen.rect(x, 9, 5, 3, "blueLight");
  for (const [x, color] of /** @type {const} */ ([
    [19, "teal"],
    [44, "amber"],
    [69, "red"],
  ]))
    screen
      .rect(x, 37, 22, 9, "whiteDark")
      .rect(x + 2, 39, 8, 5, color)
      .rect(x + 12, 40, 8, 1, "gray")
      .rect(x + 12, 42, 6, 1, "gray");

  const watermark = new Layer();
  for (let start = 6; start < 116; start += 26)
    for (let step = 0; step < 30; step += 3) {
      const [x, y] = [start + step, 46 - step];
      if (x >= 17 && x < 93 && y >= 15) watermark.rect(x, y, 2, 1, "#b9c4dd");
    }

  const photo = new Layer()
    .polygon(
      [
        [24, 30],
        [29, 24],
        [39, 24],
        [44, 29],
        [52, 29],
        [54, 32],
        [22, 32],
      ],
      "red",
    )
    .rect(28, 31, 5, 4, "grayDark")
    .rect(43, 31, 5, 4, "grayDark");

  const lock = new Layer()
    .ellipse(96, 24, 18, 23, "grayLight")
    .ellipse(99, 27, 12, 17, "clear")
    .rect(96, 36, 18, 11, "clear")
    .rect(92, 38, 26, 22, "amber")
    .rect(92, 56, 26, 4, "amberDark")
    .rect(94, 40, 2, 14, "amberLight")
    .rect(96, 34, 3, 5, "grayLight")
    .rect(111, 34, 3, 5, "grayLight")
    .ellipse(102, 44, 6, 6, "black")
    .rect(104, 48, 2, 6, "black");

  return night({ floor: 61, seed: 9 })
    .add(screen)
    .add(watermark, { outline: false })
    .add(photo)
    .add(lock);
}

/** 黒板の前の先生と、3人の生徒 */
function programmingTeacher() {
  const board = new Layer()
    .rect(8, 4, 80, 44, "brown")
    .rect(10, 6, 76, 40, "#1c4a3c")
    .rect(8, 48, 80, 2, "brownDark")
    .dither(10, 6, 76, 40, "#1f5443", 5);

  const blocks = new Layer();
  /** @param {number} x @param {number} y @param {number} width @param {Color} color @param {Color} dark */
  const block = (x, y, width, color, dark) =>
    blocks
      .rect(x, y, width, 7, color)
      .rect(x, y + 6, width, 1, dark)
      .rect(x + 3, y + 7, 4, 1, color)
      .rect(x + 3, y, 4, 1, dark)
      .rect(x + width - 12, y + 2, 8, 3, "white");
  block(16, 10, 38, "amber", "amberDark");
  block(16, 18, 30, "blue", "blueDark");
  block(16, 26, 44, "purple", "purpleDark");
  blocks.rect(16, 34, 4, 7, "purple");
  block(20, 34, 28, "green", "greenDark");

  const chalk = new Layer()
    .rect(64, 14, 17, 1, "white")
    .rect(64, 19, 13, 1, "white")
    .line(
      [
        [66, 40],
        [72, 32],
        [77, 36],
        [82, 24],
      ],
      "amberLight",
    );

  const teacher = new Layer()
    .ellipse(96, 12, 20, 19, "teal")
    .ellipse(99, 16, 14, 14, "black")
    .rect(100, 18, 12, 11, "skin")
    .rect(100, 17, 12, 3, "#1a1a34")
    .rect(103, 22, 2, 3, "black")
    .rect(108, 22, 2, 3, "black")
    .rect(104, 27, 5, 1, "skinDark")
    .polygon(
      [
        [93, 62],
        [94, 34],
        [100, 30],
        [112, 30],
        [119, 35],
        [120, 62],
      ],
      "teal",
    )
    .rect(105, 32, 3, 20, "tealDark")
    .rect(94, 50, 3, 12, "tealDark")
    .polygon(
      [
        [97, 36],
        [84, 27],
        [82, 30],
        [94, 42],
      ],
      "teal",
    )
    .rect(79, 25, 5, 5, "skin")
    .line(
      [
        [79, 25],
        [70, 19],
      ],
      "white",
    );

  const picture = night({ floor: 62, seed: 11, stars: false })
    .add(board)
    .add(blocks)
    .add(chalk, { outline: false })
    .add(teacher);
  for (const [x, hair, clothes] of /** @type {const} */ ([
    [14, "brownDark", "red"],
    [38, "#24243f", "blue"],
    [62, "#51331b", "amber"],
  ]))
    picture.add(
      new Layer()
        .ellipse(x, 49, 16, 15, hair)
        .rect(x - 3, 63, 22, 9, clothes)
        .rect(x + 3, 51, 5, 1, "gray"),
    );
  return picture;
}

/** ブラウザの中の、会社の建物 */
function corporateSite() {
  const browser = new Layer()
    .rect(10, 5, 108, 62, "whiteDark")
    .rect(10, 5, 108, 8, "gray")
    .rect(13, 7, 4, 4, "red")
    .rect(19, 7, 4, 4, "amber")
    .rect(25, 7, 4, 4, "green")
    .rect(34, 7, 70, 4, "white")
    .rect(12, 13, 104, 52, "blueLight");
  const scenery = new Layer()
    .rect(12, 56, 104, 9, "greenDark")
    .rect(12, 56, 104, 2, "green")
    .ellipse(90, 17, 10, 10, "amberLight")
    .rect(18, 22, 16, 4, "white")
    .rect(22, 19, 8, 4, "white")
    .rect(98, 33, 14, 4, "white");

  const office = new Layer()
    .rect(44, 19, 30, 40, "grayLight")
    .rect(70, 19, 4, 40, "gray")
    .rect(44, 19, 30, 2, "white")
    .rect(74, 32, 22, 27, "whiteDark")
    .rect(92, 32, 4, 27, "grayLight")
    .rect(28, 38, 16, 21, "whiteDark")
    .rect(28, 38, 16, 2, "white");
  for (let y = 24; y < 50; y += 6)
    for (const x of [47, 53, 59, 65])
      office.rect(x, y, 4, 3, (x + y) % 5 ? "blueDark" : "amberLight");
  for (const y of [37, 43, 49])
    for (const x of [77, 82, 87]) office.rect(x, y, 3, 3, "blue");
  for (const y of [43, 49])
    for (const x of [31, 37]) office.rect(x, y, 4, 3, "blue");
  office.rect(55, 52, 8, 7, "grayDark").rect(58, 52, 1, 7, "grayLight");

  const trees = new Layer();
  for (const x of [20, 102])
    trees
      .rect(x + 3, 54, 2, 5, "brownDark")
      .ellipse(x, 45, 9, 10, "green")
      .dotsAt(
        [
          [x + 2, 47],
          [x + 3, 47],
          [x + 2, 48],
        ],
        "#a5e08a",
      );
  const pointer = new Layer().polygon(
    [
      [99, 40],
      [99, 58],
      [103, 54],
      [106, 61],
      [109, 60],
      [106, 53],
      [112, 53],
    ],
    "white",
  );

  return night({ seed: 2 })
    .add(browser)
    .add(scenery, { outline: false })
    .add(office)
    .add(trees)
    .add(pointer);
}

/** 煙の出た印刷機と、直しに行く人の工具 */
function engineerDispatch() {
  const desk = new Layer()
    .rect(20, 58, 74, 3, "brown")
    .rect(24, 61, 4, 11, "brownDark")
    .rect(86, 61, 4, 11, "brownDark");
  const printer = new Layer()
    .rect(28, 31, 58, 24, "whiteDark")
    .rect(28, 31, 58, 3, "white")
    .rect(28, 50, 58, 5, "grayLight")
    .rect(34, 20, 46, 11, "gray")
    .rect(37, 14, 40, 8, "white")
    .rect(40, 16, 30, 1, "grayLight")
    .rect(40, 18, 24, 1, "grayLight")
    .rect(34, 40, 46, 6, "grayDark")
    .rect(37, 44, 40, 11, "white")
    .rect(41, 47, 28, 1, "grayLight")
    .rect(41, 49, 32, 1, "grayLight")
    .rect(41, 51, 20, 1, "grayLight")
    .rect(72, 34, 10, 4, "red")
    .rect(74, 35, 2, 2, "white")
    .rect(33, 34, 4, 3, "green");
  const warning = new Layer()
    .polygon(
      [
        [98, 4],
        [112, 28],
        [84, 28],
      ],
      "amber",
    )
    .polygon(
      [
        [98, 8],
        [108, 26],
        [88, 26],
      ],
      "amberLight",
    )
    .rect(97, 13, 3, 8, "black")
    .rect(97, 23, 3, 2, "black");
  const smoke = new Layer();
  for (const [x, y, size] of /** @type {const} */ ([
    [22, 18, 8],
    [15, 10, 7],
    [24, 5, 6],
  ]))
    smoke
      .ellipse(x, y, size, size, "gray")
      .ellipse(x + 1, y + 1, size - 3, size - 3, "grayLight");
  const wrench = new Layer()
    .line(
      [
        [97, 62],
        [114, 42],
      ],
      "grayLight",
      5,
    )
    .line(
      [
        [96, 61],
        [113, 41],
      ],
      "white",
    )
    .ellipse(108, 32, 14, 14, "grayLight")
    .polygon(
      [
        [116, 30],
        [124, 30],
        [124, 38],
        [118, 41],
        [114, 37],
      ],
      "clear",
    )
    .ellipse(91, 58, 10, 10, "grayLight")
    .ellipse(94, 61, 4, 4, "clear");

  return night({ floor: 58, seed: 13 })
    .add(desk)
    .add(printer)
    .add(warning)
    .add(smoke)
    .add(wrench);
}

/** 表とグラフと、テレビ */
function excelTool() {
  const sheet = new Layer()
    .rect(8, 6, 76, 50, "white")
    .rect(8, 6, 76, 7, "greenDark")
    .rect(11, 8, 14, 3, "white")
    .rect(8, 13, 76, 4, "whiteDark")
    .rect(8, 13, 7, 43, "whiteDark");
  for (let x = 15; x < 84; x += 14) sheet.rect(x, 13, 1, 43, "grayLight");
  for (let y = 17; y < 56; y += 6) sheet.rect(8, y, 76, 1, "grayLight");
  for (let y = 19; y < 54; y += 6)
    for (const x of [18, 32]) sheet.rect(x, y, 6 + ((x * y) % 5), 2, "gray");
  sheet
    .rect(15, 29, 15, 7, "green")
    .rect(16, 30, 13, 5, "white")
    .rect(18, 31, 8, 2, "gray")
    .rect(44, 20, 37, 33, "white")
    .frame(44, 20, 37, 33, "gray");
  for (const [index, height] of [8, 14, 11, 20, 25].entries()) {
    const last = index === 4;
    sheet
      .rect(48 + index * 6, 50 - height, 4, height, last ? "amber" : "teal")
      .rect(
        51 + index * 6,
        50 - height,
        1,
        height,
        last ? "amberDark" : "tealDark",
      );
  }

  const television = new Layer()
    .line(
      [
        [98, 22],
        [92, 10],
      ],
      "grayLight",
    )
    .line(
      [
        [104, 22],
        [112, 9],
      ],
      "grayLight",
    )
    .rect(82, 22, 38, 32, "brown")
    .rect(82, 22, 38, 2, "amberDark")
    .rect(82, 51, 38, 3, "brownDark")
    .rect(85, 26, 25, 22, "black")
    .rect(86, 27, 23, 20, "blueDark")
    .rect(86, 27, 23, 5, "blueLight")
    .rect(113, 28, 4, 4, "grayLight")
    .rect(113, 35, 4, 4, "grayLight")
    .rect(113, 43, 4, 1, "grayLight")
    .rect(113, 46, 4, 1, "grayLight")
    .rect(86, 54, 5, 5, "brownDark")
    .rect(111, 54, 5, 5, "brownDark")
    .line(
      [
        [88, 44],
        [93, 39],
        [98, 41],
        [106, 33],
      ],
      "amberLight",
      2,
    );

  return night({ floor: 60, seed: 15 }).add(sheet).add(television);
}

/** 銀行のような建物と、文字だけの端末 */
function financeSystem() {
  const building = new Layer()
    .polygon(
      [
        [10, 22],
        [47, 5],
        [84, 22],
      ],
      "white",
    )
    .polygon(
      [
        [20, 20],
        [47, 8],
        [74, 20],
      ],
      "whiteDark",
    )
    .ellipse(42, 11, 11, 9, "amber")
    .rect(47, 12, 1, 7, "amberDark")
    .rect(10, 22, 74, 4, "grayLight")
    .rect(14, 26, 66, 26, "grayDark");
  for (const x of [17, 32, 55, 70])
    building
      .rect(x, 26, 8, 26, "white")
      .rect(x + 6, 26, 2, 26, "grayLight")
      .rect(x + 2, 27, 1, 24, "whiteDark")
      .rect(x - 1, 49, 10, 3, "whiteDark");
  building
    .rect(43, 34, 9, 18, "brownDark")
    .rect(47, 34, 1, 18, "black")
    .rect(12, 52, 70, 3, "whiteDark")
    .rect(9, 55, 76, 4, "grayLight")
    .rect(9, 55, 76, 1, "white");

  const terminal = new Layer()
    .rect(84, 28, 36, 28, "whiteDark")
    .rect(84, 28, 36, 2, "white")
    .rect(87, 31, 30, 20, "black")
    .rect(84, 53, 36, 3, "grayLight")
    .rect(92, 56, 20, 4, "gray")
    .rect(80, 61, 42, 5, "whiteDark")
    .rect(80, 64, 42, 2, "grayLight");
  for (const [index, width] of [14, 22, 9, 18, 12].entries())
    terminal.rect(89, 33 + index * 3, width, 1, "green");
  terminal.rect(103, 45, 2, 2, "green").rect(89, 48, 16, 1, "greenDark");
  for (let x = 82; x < 120; x += 4) terminal.rect(x, 62, 2, 1, "gray");

  const coins = new Layer();
  for (const [x, count] of /** @type {const} */ ([
    [60, 2],
    [68, 4],
  ]))
    for (let i = 0; i < count; i++)
      coins
        .rect(x, 66 - i * 3, 9, 3, "amber")
        .rect(x, 68 - i * 3, 9, 1, "amberDark")
        .rect(x + 1, 66 - i * 3, 4, 1, "amberLight");

  return night({ floor: 59, seed: 17 }).add(building).add(terminal).add(coins);
}

/** 業務経歴の共通の絵。書類かばんと、開いたノートパソコン */
function anyWork() {
  const desk = new Layer()
    .rect(6, 58, 116, 4, "brown")
    .rect(6, 58, 116, 1, "amberDark")
    .rect(6, 61, 116, 1, "brownDark");

  const laptop = new Layer()
    .rect(48, 16, 56, 37, "gray")
    .rect(49, 17, 54, 1, "grayLight")
    .rect(51, 19, 50, 31, "blueDark")
    .rect(44, 53, 64, 4, "whiteDark")
    .rect(44, 56, 64, 1, "grayLight")
    .rect(69, 53, 14, 1, "grayLight");
  for (const [index, [indent, width, color]] of /** @type {const} */ ([
    [0, 14, "purple"],
    [4, 22, "white"],
    [4, 16, "tealLight"],
    [8, 20, "amberLight"],
    [4, 12, "white"],
    [0, 8, "purple"],
  ]).entries())
    laptop.rect(56 + indent, 23 + index * 4, width, 2, color);

  const bag = new Layer()
    .rect(20, 28, 14, 8, "brownDark")
    .rect(23, 31, 8, 5, "clear")
    .rect(10, 34, 34, 23, "brown")
    .rect(10, 34, 34, 2, "amberDark")
    .rect(10, 44, 34, 2, "brownDark")
    .rect(10, 55, 34, 2, "brownDark")
    .rect(24, 42, 6, 6, "amberLight")
    .rect(26, 44, 2, 2, "amberDark");

  const mug = new Layer()
    .rect(114, 47, 6, 7, "tealDark")
    .rect(116, 49, 2, 3, "clear")
    .rect(108, 45, 8, 12, "teal")
    .rect(114, 45, 2, 12, "tealDark")
    .rect(108, 45, 8, 1, "tealLight");

  return night({ floor: 62, seed: 21 }).add(desk).add(laptop).add(bag).add(mug);
}

/** 個人開発の共通の絵。プロンプトの出た画面 */
function anyProject() {
  const screen = monitor(16, 3, 96, 57, "#1f1f1f")
    .rect(18, 5, 92, 6, "grayDark")
    .rect(20, 7, 2, 2, "red")
    .rect(24, 7, 2, 2, "amber")
    .rect(28, 7, 2, 2, "green")
    .line(
      [
        [34, 24],
        [44, 32],
        [34, 40],
      ],
      "green",
      4,
    )
    .rect(52, 40, 22, 4, "white");
  return night({ floor: 62, seed: 23 }).add(screen);
}

/** カクテルグラスの絵で、1文字が3点四方。色は COCKTAIL_COLORS で決める */
const COCKTAIL = [
  "........................",
  "........................",
  "...s....................",
  "..................o.....",
  ".................o..s...",
  "................o.......",
  "..wwwwwwwwwwwwwwwwwwww..",
  "...wh.........rr....w...",
  "....wlgggggggrhrrggw....",
  ".....wlgggggogrrggw.....",
  "......wlgggogggggw......",
  ".......wlgoggggdw.......",
  "........wlggggdw........",
  ".........wlgggw.........",
  "..........wlgw..........",
  "...........ww...........",
  "...........wd...........",
  "...........wd...........",
  "...........wd...........",
  "...........wd...........",
  ".s........wwdd..........",
  "ssssssswwwwwwdddddssssss",
  "ssssssssssssssssssssssss",
  "ssssssssssssssssssssssss",
];

/** @type {Readonly<Record<string, Color>>} */
const COCKTAIL_COLORS = {
  ".": "night",
  s: "star",
  w: "whiteDark",
  d: "gray",
  h: "white",
  l: "tealLight",
  g: "teal",
  o: "amber",
  r: "red",
};

/** 個人開発のアイコン。絵の真ん中の正方形だけが見えるので、そこに大きく描く */
function cocktail() {
  const picture = new Layer().rect(0, 0, WIDTH, HEIGHT, "night");
  const left = (WIDTH - HEIGHT) / 2;
  const size = HEIGHT / COCKTAIL.length;
  COCKTAIL.forEach((row, y) =>
    [...row].forEach((letter, x) => {
      const color = COCKTAIL_COLORS[letter];
      if (color) picture.rect(left + x * size, y * size, size, size, color);
    }),
  );
  return picture;
}

/** スマホに届いた記事の通知。まわりに新聞とコーヒー、空に朝の太陽と夜の月を置く */
function catchUp() {
  const sky = new Layer()
    .ellipse(9, 6, 13, 13, "amberLight")
    .ellipse(5, 4, 12, 12, "clear")
    .ellipse(102, 5, 13, 13, "amber")
    .rect(105, 7, 4, 1, "amberLight")
    .rect(104, 8, 2, 2, "amberLight");
  for (const [x, y, width, height] of /** @type {const} */ ([
    [108, 1, 1, 2],
    [108, 20, 1, 2],
    [98, 11, 2, 1],
    [117, 11, 2, 1],
  ]))
    sky.rect(x, y, width, height, "amberLight");

  const desk = new Layer()
    .rect(4, 60, 120, 4, "brown")
    .rect(4, 60, 120, 1, "amberDark")
    .rect(4, 63, 120, 1, "brownDark");

  const paper = new Layer()
    .rect(8, 28, 36, 32, "white")
    .rect(8, 57, 36, 1, "whiteDark")
    .rect(8, 59, 36, 1, "whiteDark")
    .rect(11, 31, 30, 4, "grayDark")
    .rect(11, 37, 14, 10, "blueLight")
    .polygon(
      [
        [12, 46],
        [17, 40],
        [23, 46],
      ],
      "blueDark",
    );
  for (const y of [37, 40, 43, 46]) paper.rect(28, y, 13, 1, "grayLight");
  for (const y of [49, 52, 55])
    paper.rect(11, y, 14, 1, "grayLight").rect(28, y, 13, 1, "grayLight");

  const phone = new Layer()
    .rect(48, 5, 36, 62, "gray")
    .rect(49, 5, 34, 1, "grayLight")
    .rect(48, 66, 36, 1, "grayDark")
    .rect(51, 9, 30, 52, "blueDark")
    .rect(61, 7, 10, 1, "grayDark")
    .rect(64, 63, 4, 2, "grayLight");
  for (const [index, color] of /** @type {const} */ ([
    "teal",
    "amber",
    "purple",
    "blue",
    "green",
  ]).entries()) {
    const y = 11 + index * 10;
    phone
      .rect(53, y, 26, 8, "white")
      .rect(53, y + 7, 26, 1, "whiteDark")
      .rect(54, y + 1, 5, 5, color)
      .rect(61, y + 2, 16, 1, "grayDark")
      .rect(61, y + 4, 11, 1, "grayLight");
  }

  // 届いた数の印
  const badge = new Layer()
    .ellipse(76, 1, 13, 13, "red")
    .rect(80, 4, 4, 1, "white")
    .rect(80, 5, 1, 1, "white")
    .rect(80, 6, 3, 1, "white")
    .rect(83, 7, 1, 2, "white")
    .rect(80, 9, 3, 1, "white");

  const mug = new Layer()
    .rect(111, 45, 8, 10, "tealDark")
    .rect(113, 47, 4, 6, "clear")
    .rect(94, 41, 18, 19, "teal")
    .rect(109, 41, 3, 19, "tealDark")
    .rect(94, 41, 18, 2, "brownDark")
    .rect(96, 45, 2, 11, "tealLight");
  const steam = new Layer();
  for (const x of [98, 105])
    steam
      .rect(x, 35, 2, 3, "grayLight")
      .rect(x + 1, 32, 2, 3, "grayLight")
      .rect(x, 29, 2, 3, "gray");

  return night({ floor: 64, seed: 27 })
    .add(sky, { outline: false })
    .add(desk)
    .add(paper)
    .add(mug)
    .add(steam, { outline: false })
    .add(phone)
    .add(badge);
}

/** 開いたレシピのノートと、湯気の立つ鍋 */
function recipeBook() {
  const desk = new Layer()
    .rect(3, 59, 122, 4, "brown")
    .rect(3, 59, 122, 1, "amberDark")
    .rect(3, 62, 122, 1, "brownDark");

  const book = new Layer()
    .rect(6, 20, 54, 39, "amberDark")
    .rect(8, 18, 25, 38, "white")
    .rect(34, 18, 25, 38, "white")
    .rect(31, 18, 2, 38, "whiteDark")
    .rect(34, 18, 2, 38, "whiteDark")
    .rect(33, 18, 1, 38, "grayLight")
    // 左のページ。皿に盛った料理
    .rect(11, 22, 18, 3, "red")
    .rect(11, 28, 18, 16, "tealLight")
    .ellipse(12, 30, 16, 12, "whiteDark")
    .ellipse(14, 32, 12, 8, "amber")
    .ellipse(17, 33, 6, 5, "white")
    .rect(19, 35, 2, 2, "amberLight")
    .dotsAt(
      [
        [15, 36],
        [16, 34],
        [23, 34],
        [24, 37],
      ],
      "greenDark",
    )
    .rect(11, 47, 18, 1, "grayLight")
    .rect(11, 50, 14, 1, "grayLight");
  // 右のページ。材料の並び
  for (const [index, [color, width]] of /** @type {const} */ ([
    ["green", 12],
    ["amber", 9],
    ["red", 13],
    ["purple", 8],
    ["teal", 11],
  ]).entries()) {
    const y = 23 + index * 6;
    book.rect(38, y, 3, 3, color).rect(43, y + 1, width, 1, "gray");
  }

  const pot = new Layer()
    .rect(66, 39, 6, 4, "grayDark")
    .rect(114, 39, 6, 4, "grayDark")
    .rect(71, 35, 44, 24, "red")
    .rect(71, 57, 2, 2, "clear")
    .rect(113, 57, 2, 2, "clear")
    .rect(109, 35, 6, 22, "redDark")
    .rect(73, 55, 40, 4, "redDark")
    .rect(74, 39, 2, 13, "#f58a76")
    .rect(69, 32, 48, 4, "grayLight")
    .rect(69, 35, 48, 1, "gray")
    .polygon(
      [
        [73, 31],
        [80, 26],
        [106, 26],
        [113, 31],
      ],
      "whiteDark",
    )
    .rect(81, 27, 14, 1, "white")
    .rect(90, 21, 6, 5, "grayDark")
    .rect(90, 21, 6, 1, "gray");

  const steam = new Layer();
  for (const [x, y] of /** @type {const} */ ([
    [78, 6],
    [91, 3],
    [104, 6],
  ]))
    steam
      .rect(x, y + 9, 3, 5, "grayLight")
      .rect(x + 2, y + 5, 3, 5, "grayLight")
      .rect(x, y + 1, 3, 5, "gray");

  return night({ floor: 63, seed: 28 })
    .add(desk)
    .add(book)
    .add(steam, { outline: false })
    .add(pot);
}

/** コンベヤーで流れてくるコードを、虫めがねで調べるロボット。左に決まりの本、右に合格の印 */
function devAutomation() {
  const belt = new Layer()
    .rect(2, 57, 124, 7, "gray")
    .rect(2, 57, 124, 1, "grayLight")
    .rect(2, 62, 124, 2, "grayDark")
    .rect(10, 64, 5, 5, "grayDark")
    .rect(113, 64, 5, 5, "grayDark");
  for (let x = 6; x < 124; x += 9) belt.ellipse(x, 58, 4, 4, "grayDark");

  // 立てかけた、決まりの本
  const book = new Layer()
    .rect(5, 26, 22, 31, "purpleDark")
    .rect(7, 25, 21, 30, "purple")
    .rect(7, 25, 3, 30, "purpleDark")
    .rect(9, 55, 18, 1, "white")
    .rect(13, 30, 11, 8, "white")
    .rect(15, 32, 7, 1, "purpleDark")
    .rect(15, 35, 5, 1, "purpleDark")
    .rect(22, 25, 3, 13, "amber");

  // 流れてくる、コードの書かれた紙
  const papers = new Layer();
  for (const [x, ok] of /** @type {const} */ ([
    [34, false],
    [102, true],
  ])) {
    papers.rect(x, 33, 20, 24, "white").rect(x, 56, 20, 1, "whiteDark");
    for (const [index, [indent, width, color]] of /** @type {const} */ ([
      [0, 9, "purple"],
      [2, 11, "teal"],
      [2, 7, ok ? "blue" : "red"],
      [4, 9, "amber"],
      [0, 5, "purple"],
    ]).entries())
      papers.rect(x + 3 + indent, 36 + index * 3, width, 1, color);
  }
  const mark = new Layer().ellipse(111, 42, 15, 15, "green").line(
    [
      [115, 49],
      [118, 52],
      [122, 46],
    ],
    "white",
    2,
  );

  const robot = new Layer()
    .rect(77, 5, 2, 6, "grayLight")
    .ellipse(75, 2, 6, 6, "red")
    .rect(62, 11, 32, 22, "whiteDark")
    .rect(62, 11, 32, 2, "white")
    .rect(62, 31, 32, 2, "grayLight")
    .rect(59, 18, 3, 8, "gray")
    .rect(94, 18, 3, 8, "gray")
    .rect(65, 15, 26, 13, "blueDark")
    .rect(70, 18, 4, 6, "tealLight")
    .rect(82, 18, 4, 6, "tealLight")
    .rect(76, 25, 4, 1, "tealLight")
    .rect(74, 33, 8, 3, "gray")
    .rect(65, 36, 26, 21, "teal")
    .rect(65, 36, 26, 1, "tealLight")
    .rect(88, 37, 3, 20, "tealDark")
    .rect(72, 41, 12, 9, "tealDark")
    .rect(74, 43, 2, 2, "red")
    .rect(77, 43, 2, 2, "amber")
    .rect(80, 43, 2, 2, "green")
    .rect(74, 47, 8, 1, "tealLight")
    .rect(91, 39, 5, 4, "gray")
    .rect(93, 43, 4, 9, "gray");

  // 紙に当てた虫めがねと、それを持つ腕
  const lens = new Layer()
    .rect(58, 39, 8, 4, "gray")
    .line(
      [
        [58, 44],
        [53, 49],
      ],
      "brown",
      3,
    )
    .ellipse(38, 35, 17, 17, "amber")
    .ellipse(40, 37, 13, 13, "blueLight")
    .rect(42, 42, 9, 2, "red")
    .rect(43, 46, 6, 1, "amberDark")
    .rect(43, 39, 3, 1, "white");

  return night({ floor: 66, seed: 29 })
    .add(belt)
    .add(book)
    .add(papers)
    .add(mark)
    .add(robot)
    .add(lens);
}

/** コードエディタの画面と、キーボード、名刺 */
function silmo() {
  const desk = new Layer()
    .rect(2, 60, 124, 5, "brown")
    .rect(2, 60, 124, 1, "amberDark")
    .rect(2, 63, 124, 2, "brownDark");

  const editor = monitor(24, 3, 80, 51, "night")
    // 左のアイコン列、ファイルの一覧、タブ
    .rect(26, 5, 5, 46, "grayDark")
    .rect(27, 7, 3, 3, "white")
    .rect(27, 12, 3, 3, "gray")
    .rect(27, 17, 3, 3, "gray")
    .rect(31, 5, 16, 46, "floor")
    .rect(47, 5, 55, 5, "grayDark")
    .rect(47, 5, 18, 5, "night")
    .rect(47, 5, 18, 1, "teal")
    .rect(49, 7, 11, 1, "white")
    .rect(68, 7, 11, 1, "gray")
    // 下のターミナル
    .rect(47, 36, 55, 15, "black")
    .rect(47, 36, 55, 1, "gray")
    .dotsAt(
      [
        [50, 40],
        [51, 41],
        [50, 42],
      ],
      "green",
    )
    .rect(54, 41, 12, 1, "white")
    .rect(50, 44, 24, 1, "grayLight")
    .rect(50, 48, 3, 1, "green")
    .rect(55, 46, 3, 3, "white");
  for (const [index, [indent, width, color]] of /** @type {const} */ ([
    [0, 9, "amber"],
    [2, 8, "grayLight"],
    [2, 9, "tealLight"],
    [2, 7, "grayLight"],
    [0, 8, "amber"],
    [2, 9, "grayLight"],
    [2, 6, "grayLight"],
  ]).entries())
    editor.rect(33 + indent, 8 + index * 4, width, 1, color);
  editor.rect(31, 15, 16, 3, "blueDark").rect(35, 16, 9, 1, "white");
  for (const [index, words] of /** @type {const} */ ([
    [
      [0, 7, "purple"],
      [9, 10, "amberLight"],
    ],
    [
      [3, 9, "blueLight"],
      [14, 13, "tealLight"],
    ],
    [
      [3, 6, "blueLight"],
      [11, 20, "tealLight"],
    ],
    [
      [3, 11, "blueLight"],
      [16, 8, "red"],
    ],
    [[6, 22, "grayLight"]],
    [
      [3, 7, "blueLight"],
      [12, 15, "tealLight"],
    ],
    [[0, 5, "purple"]],
  ]).entries()) {
    editor.dot(49, 13 + index * 3, "gray");
    for (const [x, width, color] of words)
      editor.rect(53 + x, 13 + index * 3, width, 1, color);
  }

  // 手前に置いた名刺。似顔絵の代わりに、人の形だけを描く
  const card = new Layer()
    .rect(3, 43, 27, 17, "white")
    .rect(3, 58, 27, 2, "whiteDark")
    .rect(5, 46, 9, 10, "teal")
    .ellipse(7, 47, 5, 5, "skin")
    .rect(6, 53, 7, 3, "amber")
    .rect(16, 47, 11, 2, "grayDark")
    .rect(16, 51, 9, 1, "grayLight")
    .rect(16, 54, 11, 1, "grayLight");

  const keyboard = new Layer()
    .rect(78, 52, 46, 9, "whiteDark")
    .rect(78, 60, 46, 1, "grayLight");
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < 10; x++)
      keyboard.rect(80 + x * 4 + y, 53 + y * 2, 3, 1, x || y ? "gray" : "red");
  keyboard
    .rect(80, 57, 5, 1, "gray")
    .rect(87, 57, 24, 1, "gray")
    .rect(113, 57, 9, 1, "teal");

  return night({ floor: 66, seed: 41 })
    .add(desk)
    .add(editor)
    .add(card)
    .add(keyboard);
}

/** 描ける絵の一覧 @type {Readonly<Record<string, () => Layer>>} */
export const PICTURES = {
  works: anyWork,
  projects: anyProject,
  "works/agent-support-tool": agentSupportTool,
  "works/ec-operation": ecOperation,
  "works/spec-simulator": specSimulator,
  "works/sales-support-app": salesSupportApp,
  "works/internal-portal": internalPortal,
  "works/programming-teacher": programmingTeacher,
  "works/corporate-site": corporateSite,
  "works/engineer-dispatch": engineerDispatch,
  "works/excel-tool": excelTool,
  "works/finance-system": financeSystem,
  "projects/catch-up": catchUp,
  "projects/recipe-book": recipeBook,
  "projects/dev-automation": devAutomation,
  "projects/silmo": silmo,
  "icons/mpoop3dpq": cocktail,
};
