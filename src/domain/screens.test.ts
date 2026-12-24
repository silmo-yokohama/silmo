// 仕様: SCR-project
// 設計: DAT-screens
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

import { ALL_SCREENS, projectScreens } from "./screens";

const PUBLIC = new URL("../../public/", import.meta.url);

test("画面の画像の一覧と、置いてある画像は、過不足なく同じ", () => {
  const placed = readdirSync(new URL("images/screens/", PUBLIC));
  expect(ALL_SCREENS.map(({ src }) => src).sort()).toEqual(
    placed.map((file) => `/images/screens/${file}`).sort(),
  );
});

test("書いてある大きさは、置いてある画像と同じ", () => {
  for (const { src, width, height } of ALL_SCREENS) {
    const png = readFileSync(new URL(`.${src}`, PUBLIC));
    const size = [png.readUInt32BE(16), png.readUInt32BE(20)];
    expect([src, ...size]).toEqual([src, width, height]);
  }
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
