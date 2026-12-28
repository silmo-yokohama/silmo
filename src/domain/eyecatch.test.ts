// 仕様: SCR-extensions, SCR-works, SCR-projects
// 設計: DAT-eyecatch
import { expect, test } from "vitest";

import { CAREER_IDS } from "./career-ids";
import {
  EYECATCH_IDS,
  ICON_IDS,
  projectEyecatch,
  projectIcon,
  workEyecatch,
  workIcon,
} from "./eyecatch";
import { pngNamesIn, pngSizeOf } from "./fixture";

test("絵のある ID の一覧と、置いてある絵は、過不足なく同じ", () => {
  expect([...EYECATCH_IDS.works].sort()).toEqual(pngNamesIn("works").sort());
  expect([...EYECATCH_IDS.projects].sort()).toEqual(
    pngNamesIn("projects").sort(),
  );
});

test("置いてある絵は、名前と同じ ID の業務経歴と個人開発に出る", () => {
  for (const id of pngNamesIn("works"))
    expect(workEyecatch(id).src).toBe(`/images/works/${id}.png`);
  for (const id of pngNamesIn("projects"))
    expect(projectEyecatch(id).src).toBe(`/images/projects/${id}.png`);
});

test("対応表の業務経歴には、それぞれの絵が出て、共通の絵にならない", () => {
  for (const id of Object.values(CAREER_IDS))
    expect(workEyecatch(id).src).toBe(`/images/works/${id}.png`);
});

test("絵のない業務経歴と個人開発には、それぞれの共通の絵を出す", () => {
  expect(workEyecatch("no-picture").src).toBe("/images/works.png");
  expect(projectEyecatch("no-picture").src).toBe("/images/projects.png");
  // JavaScript のオブジェクトに初めからある名前を、ID と取り違えない
  expect(workEyecatch("constructor").src).toBe("/images/works.png");
});

test("絵の縦横の比は16対9で、点の絵は横128縦72、画面の画像を入れた絵は横800まで", () => {
  const all = [
    workEyecatch("no-picture"),
    projectEyecatch("no-picture"),
    ...pngNamesIn("works").map(workEyecatch),
    ...pngNamesIn("projects").map(projectEyecatch),
  ];
  for (const { src, width, height, pixelated } of all) {
    expect({ src, ...pngSizeOf(src) }).toEqual({ src, width, height });
    expect(width * 9).toBe(height * 16);
    if (pixelated) expect(width).toBe(128);
    else expect(width).toBeLessThanOrEqual(800);
  }
});

test("アイコンは、点で描いた絵の中の正方形を指す", () => {
  const all = [
    workIcon("no-picture"),
    projectIcon("no-picture"),
    ...pngNamesIn("works").map(workIcon),
    ...pngNamesIn("projects").map(projectIcon),
  ];
  for (const { src, x, y, size, picture } of all) {
    expect({ src, ...pngSizeOf(src) }).toEqual({ src, ...picture });
    expect(Math.min(x, y), src).toBeGreaterThanOrEqual(0);
    expect(x + size, src).toBeLessThanOrEqual(picture.width);
    expect(y + size, src).toBeLessThanOrEqual(picture.height);
  }
});

test("見せる所を決めた業務経歴と個人開発には、絵が全部ある", () => {
  expect(EYECATCH_IDS.works).toEqual(expect.arrayContaining(ICON_IDS.works));
  expect(EYECATCH_IDS.projects).toEqual(
    expect.arrayContaining(ICON_IDS.projects),
  );
});

test("見せる所を決めた個人開発のアイコンは、その所を見せる", () => {
  expect(projectIcon("recipe-book")).toMatchObject({ x: 61, y: 1, size: 64 });
});

test("見せる所を決めていない絵は、真ん中の正方形を見せる", () => {
  // 横128、縦72の絵の、左右を28ずつ切る
  const center = { x: 28, y: 0, size: 72 };
  expect(workIcon("no-picture")).toMatchObject(center);
  expect(projectIcon("no-picture")).toMatchObject(center);
  // もう片方に、同じ ID の絵があっても同じ
  expect(workIcon("recipe-book")).toMatchObject(center);
  expect(projectIcon("ec-operation")).toMatchObject(center);
});

test("画面の画像を入れた絵だけに、アイコン用の絵がある", () => {
  const photos = pngNamesIn("projects").filter(
    (id) => !projectEyecatch(id).pixelated,
  );
  expect(pngNamesIn("icons").sort()).toEqual(photos.sort());
});
