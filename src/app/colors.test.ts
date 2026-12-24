// 仕様: SCR-common, SCR-project, SCR-settings, OVW-quality
import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { THEME_CHOICES } from "@/domain/settings";
import { SHARE_COLORS } from "@/features/share/ShareImage";

const read = (name: string) =>
  readFileSync(new URL(name, import.meta.url), "utf8");

type Colors = ReadonlyMap<string, string>;

const COLORS_CSS = read("./colors.css").replace(/\/\*.*?\*\//gs, "");

/** 透けてよいのは、下を暗くするための影と幕だけ。ほかが透けると、文字とのコントラストを計算できない */
const TRANSLUCENT = ["shadow", "backdrop"];

/** `start` で始まる波括弧の中の色を読む。読めない書き方や、同じ名前の2つ目があれば止める */
function readColors(start: string): Colors {
  const [, block, ...rest] = COLORS_CSS.split(start);
  if (!block || rest.length > 0)
    throw new Error(`${start} が colors.css に1つだけない`);
  const colors = new Map<string, string>();
  const lines = block
    .slice(0, block.indexOf("}"))
    .matchAll(/--color-(.+?): (.+?);/g);
  for (const [, name = "", value = ""] of lines) {
    // テーマの頭で、Tailwind の色を消す行と、透明
    if (name === "*" || name === "transparent") continue;
    const form = TRANSLUCENT.includes(name)
      ? /^#[0-9a-f]{8}$/
      : /^#[0-9a-f]{6}$/;
    if (!form.test(value) || colors.has(name))
      throw new Error(`${start} の ${name}: ${value} を読めない`);
    colors.set(name, value);
  }
  return colors;
}

const DARK = readColors("@theme {");

const THEMES = THEME_CHOICES.map(({ value }) => value);

/** WCAG 2.2 の相対輝度 */
function luminance(color: string): number {
  const channel = (at: number) => {
    const value = parseInt(color.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(one: string, other: string): number {
  const [a, b] = [luminance(one), luminance(other)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** 問題のあるソースの行の背景に、問題の色を混ぜる割合（%） */
const PROBLEM_SHARE = Number(
  /background: color-mix\(in srgb, var\(--problem\) (\d+)%, transparent\)/.exec(
    read("../components/ui/code/code.css"),
  )?.[1],
);

/** `color` を `PROBLEM_SHARE` だけ `background` に重ねた色 */
function tint(color: string, background: string): string {
  const channels = [1, 3, 5].map((at) => {
    const [a = 0, b = 0] = [color, background].map((value) =>
      parseInt(value.slice(at, at + 2), 16),
    );
    return Math.round(b + ((a - b) * PROBLEM_SHARE) / 100);
  });
  return `#${channels.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

/** 文字の色と、画面でそれが載る背景。`error-line` と `warning-line` は、問題のあるソースの行 */
const PAIRS: [texts: string[], backgrounds: string[]][] = [
  [
    ["ink", "bright", "muted", "link"],
    ["editor", "panel", "hover"],
  ],
  // 選んだファイルと、拡張機能の一覧で選んだ1件
  [["ink", "bright"], ["selected"]],
  [["muted"], ["field"]],
  [["button-ink"], ["button"]],
  [["folder", "file-md", "file-yml", "file-ts", "file-docker"], ["panel"]],
  [["folder"], ["hover"]],
  // ターミナルのプロンプトと、返事の行
  [
    ["term-ok", "term-path", "term-error"],
    ["panel", "hover"],
  ],
  // 更新履歴の、変わったことの種類
  [["term-ok"], ["editor"]],
  // 入力欄の文字と例の文、問い合わせで直してほしい理由
  [["ink", "muted"], ["input"]],
  [["term-error"], ["editor"]],
  // コミットの番号と、エラーの出たソースの行
  [["term-warning"], ["editor", "panel", "hover"]],
  // 塗ったカーソルの上の文字
  [["panel"], ["ink"]],
  // ターミナルの演出を止めるボタン
  [["ink"], ["field"]],
  // タブの印
  [["file-md", "file-yml", "file-ts", "file-docker"], ["editor"]],
  [
    [
      "tok-key",
      "tok-string",
      "tok-number",
      "tok-comment",
      "tok-heading",
      "line-number",
    ],
    // ソースは、`cat` でターミナルにも出る
    ["editor", "panel", "error-line", "warning-line"],
  ],
  [["ink", "term-error"], ["error-line"]],
  [["ink", "term-warning"], ["warning-line"]],
];

/** 意味のある図形の色と、それが載る背景 */
const SHAPES: typeof PAIRS = [
  // スキルの段階の点、入力欄の枠、設定で変えた項目の線
  [["link", "level-off", "input-line", "line-active"], ["editor"]],
  // 開いている所の線と、スマホのターミナルのつまみ
  [["line-active", "handle"], ["panel"]],
];

/** 塗ったボタンと、ふつうのボタンの差の下限。AA が求める数ではない。ほとんど同じ色を落とすために置き、4つの配色の今の差（1.9〜5.2）より少し低くした */
const BUTTON_GAP = 1.5;

/** 差が足りない組 */
function tooLow(colors: Colors, pairs: typeof PAIRS, least: number) {
  const colorOf = (name: string) => {
    const color = colors.get(name);
    if (!color) throw new Error(`${name} が colors.css にない`);
    return color;
  };
  const backgroundOf = (name: string) =>
    name.endsWith("-line") && !colors.has(name)
      ? tint(colorOf(`term-${name.replace("-line", "")}`), colorOf("editor"))
      : colorOf(name);
  return pairs.flatMap(([texts, backgrounds]) =>
    texts.flatMap((text) =>
      backgrounds
        .map((background) => ({
          pair: `${text} / ${background}`,
          ratio: contrast(colorOf(text), backgroundOf(background)),
        }))
        .filter(({ ratio }) => ratio < least),
    ),
  );
}

test("問題のある行の背景の割合を、CSS から読めている", () => {
  expect(PROBLEM_SHARE).toBeGreaterThan(0);
});

describe.each(THEMES)("配色テーマ %s", (theme) => {
  const colors =
    theme === "dark" ? DARK : readColors(`[data-theme="${theme}"] {`);

  test("全部の色を決めている", () => {
    expect([...colors.keys()].sort()).toEqual([...DARK.keys()].sort());
  });

  test("塗ったボタンを、隣のふつうのボタンと色で見分けられる", () => {
    expect(tooLow(colors, [[["button"], ["selected"]]], BUTTON_GAP)).toEqual(
      [],
    );
  });

  test("文字の色と背景のコントラストが、AA（4.5）に届く", () => {
    expect(tooLow(colors, PAIRS, 4.5)).toEqual([]);
  });

  test("意味のある図形の色と背景のコントラストが、AA（3）に届く", () => {
    expect(tooLow(colors, SHAPES, 3)).toEqual([]);
  });
});

test("スマホのブラウザの上のバーは、画面の上のバーと同じ色にする", () => {
  expect(read("./layout.tsx")).toContain(
    `name="theme-color" content="${DARK.get("panel")}"`,
  );
});

test("共有したときの画像は、画面と同じ色で描く", () => {
  expect(Object.fromEntries(DARK)).toMatchObject(SHARE_COLORS);
});

test("塗ったボタンでは、選んだときの枠を、文字の色で引く。いつもの枠は、塗った色と同じことがあるため", () => {
  const src = new URL("../", import.meta.url);
  const filled = readdirSync(src, { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith(".css"))
    .flatMap((name) => read(new URL(name, src).href).match(/@apply .*;/g) ?? [])
    .filter((classes) => / bg-button[ ;]/.test(classes));
  expect(filled.length).toBeGreaterThan(0);
  for (const classes of filled) expect(classes).toMatch(/ on-button /);
  expect(read("./globals.css")).toMatch(
    /@utility on-button \{\s+&:focus-visible \{\s+outline-color: var\(--color-button-ink\);\s+outline-offset: -4px;/,
  );
});
