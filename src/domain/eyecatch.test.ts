// 仕様: SCR-extensions, SCR-works, SCR-projects
// 設計: DAT-eyecatch
import { readdirSync, readFileSync } from "node:fs";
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

const PUBLIC = new URL("../../public/", import.meta.url);
const namesIn = (folder: string) =>
  readdirSync(new URL(`images/${folder}/`, PUBLIC)).map((file) =>
    file.replace(/\.png$/, ""),
  );

/** PNG の頭に書いてある大きさ */
function sizeOf(src: string) {
  const png = readFileSync(new URL(`.${src}`, PUBLIC));
  expect(png.subarray(1, 4).toString("latin1")).toBe("PNG");
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

test("絵のある ID の一覧と、置いてある絵は、過不足なく同じ", () => {
  expect([...EYECATCH_IDS.works].sort()).toEqual(namesIn("works").sort());
  expect([...EYECATCH_IDS.projects].sort()).toEqual(namesIn("projects").sort());
});

test("置いてある絵は、名前と同じ ID の業務経歴と個人開発に出る", () => {
  for (const id of namesIn("works"))
    expect(workEyecatch(id).src).toBe(`/images/works/${id}.png`);
  for (const id of namesIn("projects"))
    expect(projectEyecatch(id).src).toBe(`/images/projects/${id}.png`);
});

test("対応表の業務経歴は、前の ID でも今の ID でも同じ絵が出て、共通の絵にならない", () => {
  for (const [before, now] of Object.entries(CAREER_IDS)) {
    expect(workEyecatch(before)).toEqual(workEyecatch(now));
    expect(workEyecatch(now).src).toBe(`/images/works/${now}.png`);
  }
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
    ...namesIn("works").map(workEyecatch),
    ...namesIn("projects").map(projectEyecatch),
  ];
  for (const { src, width, height, pixelated } of all) {
    expect({ src, ...sizeOf(src) }).toEqual({ src, width, height });
    expect(width * 9).toBe(height * 16);
    if (pixelated) expect(width).toBe(128);
    else expect(width).toBeLessThanOrEqual(800);
  }
});

test("アイコンは、点で描いた絵の中の正方形を指す", () => {
  const all = [
    workIcon("no-picture"),
    projectIcon("no-picture"),
    ...namesIn("works").map(workIcon),
    ...namesIn("projects").map(projectIcon),
  ];
  for (const { src, x, y, size, picture } of all) {
    expect({ src, ...sizeOf(src) }).toEqual({ src, ...picture });
    expect(Math.min(x, y), src).toBeGreaterThanOrEqual(0);
    expect(x + size, src).toBeLessThanOrEqual(picture.width);
    expect(y + size, src).toBeLessThanOrEqual(picture.height);
  }
});

test("見せる所を決めた業務経歴と個人開発には、絵が全部ある", () => {
  const pictures = [...EYECATCH_IDS.works, ...EYECATCH_IDS.projects];
  for (const id of ICON_IDS) expect(pictures).toContain(id);
});

test("見せる所を決めた個人開発のアイコンは、その所を見せる", () => {
  expect(projectIcon("recipe-book")).toMatchObject({ x: 61, y: 1, size: 64 });
});

test("見せる所を決めていない絵は、真ん中の正方形を見せる", () => {
  // 横128、縦72の絵の、左右を28ずつ切る
  const center = { x: 28, y: 0, size: 72 };
  expect(workIcon("no-picture")).toMatchObject(center);
  expect(projectIcon("no-picture")).toMatchObject(center);
});

test("業務経歴のアイコンは、前の ID でも今の ID でも同じ", () => {
  for (const [before, now] of Object.entries(CAREER_IDS))
    expect(workIcon(before)).toEqual(workIcon(now));
});

test("画面の画像を入れた絵だけに、アイコン用の絵がある", () => {
  const photos = namesIn("projects").filter(
    (id) => !projectEyecatch(id).pixelated,
  );
  expect(namesIn("icons").sort()).toEqual(photos.sort());
});
