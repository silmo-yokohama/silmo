// 仕様: SCR-project
// 設計: DAT-diagram
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

import { DIAGRAM_IDS, projectDiagram } from "./diagram";

const PUBLIC = new URL("../../public/", import.meta.url);
const SOURCES = new URL("../../docs/design/diagrams/", import.meta.url);

test("構成図のある ID の一覧と、置いてある絵は、過不足なく同じ", () => {
  const placed = readdirSync(new URL("images/diagrams/", PUBLIC));
  expect(DIAGRAM_IDS.map((id) => `${id}.png`).sort()).toEqual(placed.sort());
});

test("どの構成図にも、描き直すための元のデータがある", () => {
  const sources = readdirSync(SOURCES);
  expect(DIAGRAM_IDS.map((id) => `${id}.json`).sort()).toEqual(sources.sort());
});

test("書いてある大きさは、置いてある絵と同じ", () => {
  for (const id of DIAGRAM_IDS) {
    const diagram = projectDiagram(id);
    const png = readFileSync(new URL(`.${diagram?.src}`, PUBLIC));
    expect(diagram).toMatchObject({
      width: png.readUInt32BE(16),
      height: png.readUInt32BE(20),
    });
  }
});

test("構成図のない個人開発には、何も返さない", () => {
  expect(projectDiagram("no-picture")).toBeUndefined();
  // JavaScript のオブジェクトに初めからある名前を、ID と取り違えない
  expect(projectDiagram("constructor")).toBeUndefined();
});
