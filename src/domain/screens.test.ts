// 仕様: SCR-project
// 設計: DAT-screens
import { expect, test } from "vitest";

import { pngNamesIn, pngSizeOf } from "./fixture";
import { ALL_SCREENS, projectScreens } from "./screens";

test("画面の画像の一覧と、置いてある画像は、過不足なく同じ", () => {
  expect(ALL_SCREENS.map(({ src }) => src).sort()).toEqual(
    pngNamesIn("screens")
      .map((name) => `/images/screens/${name}.png`)
      .sort(),
  );
});

test("書いてある大きさは、置いてある画像と同じ", () => {
  for (const { src, width, height } of ALL_SCREENS)
    expect({ src, ...pngSizeOf(src) }).toEqual({ src, width, height });
});

test("ぼけないように、横は480以上にする", () => {
  for (const { src, width } of ALL_SCREENS)
    expect(width, src).toBeGreaterThanOrEqual(480);
});

test("ID で引くと、書いた順に返す", () => {
  expect(projectScreens("catch-up").map(({ label }) => label)).toEqual([
    "トップ",
    "カテゴリの一覧",
    "記事の要約",
  ]);
});

test("画面の画像のない個人開発には、1枚も返さない", () => {
  expect(projectScreens("no-picture")).toEqual([]);
  // JavaScript のオブジェクトに初めからある名前を、ID と取り違えない
  expect(projectScreens("constructor")).toEqual([]);
});
