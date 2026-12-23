// 仕様: SCR-common, OVW-quality
import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { SHARE_COLORS } from "@/features/share/ShareImage";

const read = (name: string) =>
  readFileSync(new URL(name, import.meta.url), "utf8");

const colors = new Map(
  [...read("./colors.css").matchAll(/--color-([\w-]+): (#[0-9a-f]{6});/g)].map(
    ([, name, value]) => [name, value],
  ),
);

/** WCAG 2.2 の相対輝度 */
function luminance(name: string): number {
  const color = colors.get(name);
  if (!color) throw new Error(`${name} が colors.css にない`);
  const channel = (at: number) => {
    const value = parseInt(color.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(text: string, background: string): number {
  const [a, b] = [luminance(text), luminance(background)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** 文字の色と、画面でそれが載る背景 */
const PAIRS: [texts: string[], backgrounds: string[]][] = [
  [
    ["ink", "bright", "muted", "link"],
    ["editor", "panel", "hover"],
  ],
  [["bright"], ["selected"]],
  [["muted"], ["field"]],
  [["button-ink"], ["button"]],
  [
    ["folder", "file-md", "file-yml", "file-py", "file-ts", "file-docker"],
    ["panel"],
  ],
  [["folder"], ["hover"]],
  // ターミナルのプロンプトと、返事の行
  [
    ["term-ok", "term-path", "term-error"],
    ["panel", "hover"],
  ],
  // 更新履歴の、変わったことの種類
  [["term-ok"], ["editor"]],
  // 問い合わせの入力欄と、直してほしい理由
  [["ink"], ["input"]],
  [["term-error"], ["editor"]],
  // コミットの番号と、エラーの出たソースの行
  [["term-warning"], ["editor", "panel", "hover"]],
  // 塗ったカーソルの上の文字
  [["panel"], ["ink"]],
  // ターミナルの候補のボタン
  [["ink"], ["field"]],
  // タブの印
  [["file-md", "file-yml", "file-py", "file-ts", "file-docker"], ["editor"]],
  [
    [
      "tok-key",
      "tok-string",
      "tok-number",
      "tok-comment",
      "tok-heading",
      "line-number",
    ],
    ["editor"],
  ],
];

/** 差が足りない組 */
const tooLow = (pairs: typeof PAIRS, least: number) =>
  pairs.flatMap(([texts, backgrounds]) =>
    texts.flatMap((text) =>
      backgrounds
        .filter((background) => contrast(text, background) < least)
        .map((background) => `${text} / ${background}`),
    ),
  );

test("文字の色と背景のコントラストが、AA（4.5）に届く", () => {
  expect(tooLow(PAIRS, 4.5)).toEqual([]);
});

test("意味のある図形の色と背景のコントラストが、AA（3）に届く", () => {
  // スキルの段階の点と、入力欄の枠
  expect(
    tooLow([[["link", "level-off", "input-line"], ["editor"]]], 3),
  ).toEqual([]);
});

test("スマホのブラウザの上のバーは、画面の上のバーと同じ色にする", () => {
  expect(read("./layout.tsx")).toContain(
    `name="theme-color" content="${colors.get("panel")}"`,
  );
});

test("共有したときの画像は、画面と同じ色で描く", () => {
  expect(Object.fromEntries(colors)).toMatchObject(SHARE_COLORS);
});
