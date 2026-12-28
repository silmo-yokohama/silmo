// 仕様: SCR-project
// 設計: DAT-diagram
import { readdirSync } from "node:fs";
import { expect, test } from "vitest";

import { DIAGRAM_IDS, projectDiagram } from "./diagram";
import { bytesOf, pngNamesIn, pngSizeOf } from "./fixture";

const SOURCES = new URL("../../docs/design/diagrams/", import.meta.url);

test("構成図のある ID の一覧と、置いてある絵は、過不足なく同じ", () => {
  expect([...DIAGRAM_IDS].sort()).toEqual(pngNamesIn("diagrams").sort());
});

test("どの構成図にも、描き直すための元のデータがある", () => {
  const sources = readdirSync(SOURCES);
  expect(DIAGRAM_IDS.map((id) => `${id}.json`).sort()).toEqual(sources.sort());
});

test("書いてある大きさは、置いてある絵と同じ", () => {
  for (const id of DIAGRAM_IDS) {
    const src = `/images/diagrams/${id}.png`;
    expect(projectDiagram(id)).toEqual({ src, ...pngSizeOf(src) });
  }
});

test("縮めずに届けるので、1枚は100KB までに収める", () => {
  for (const name of pngNamesIn("diagrams"))
    expect(bytesOf(`/images/diagrams/${name}.png`), name).toBeLessThanOrEqual(
      100_000,
    );
});

test("構成図のない個人開発には、何も返さない", () => {
  expect(projectDiagram("no-picture")).toBeUndefined();
  // JavaScript のオブジェクトに初めからある名前を、ID と取り違えない
  expect(projectDiagram("constructor")).toBeUndefined();
});
