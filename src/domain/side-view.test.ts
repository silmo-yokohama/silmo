// 仕様: SCR-common, SCR-play
import { expect, test } from "vitest";

import { FILES, projectFile, SCRIPT_FOLDER, workFile } from "./files";
import { sideViewFor } from "./side-view";

test("ほかのファイルが前に出たら、そのファイルが並んでいる画面に切り替える", () => {
  expect(sideViewFor(workFile("sample"), "explorer")).toBe("extensions");
  expect(sideViewFor(projectFile("sample"), "explorer")).toBe("extensions");
  expect(sideViewFor(FILES.works, "explorer")).toBe("extensions");
  expect(sideViewFor(FILES.contact, "extensions")).toBe("explorer");
});

test("今の画面に並んでいるファイルなら、切り替えない", () => {
  expect(sideViewFor(workFile("sample"), "extensions")).toBe("extensions");
  expect(sideViewFor(FILES.contact, "explorer")).toBe("explorer");
});

test("遊びのファイルはツリーに並んでいるので、エクスプローラーに切り替える", () => {
  expect(sideViewFor(`${SCRIPT_FOLDER}/neko.ts`, "extensions")).toBe(
    "explorer",
  );
});

test("設定はどこにも並ばないので、開いても切り替えない", () => {
  expect(sideViewFor(FILES.settings, "explorer")).toBe("explorer");
  expect(sideViewFor(FILES.settings, "extensions")).toBe("extensions");
});

test("ブランチを出している間は、どのファイルが前に出ても切り替えない", () => {
  for (const file of [workFile("sample"), FILES.contact, FILES.settings]) {
    expect(sideViewFor(file, "branches")).toBe("branches");
  }
});
