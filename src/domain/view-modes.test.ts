// 仕様: SCR-common, SCR-settings
import { expect, test } from "vitest";

import { changeViewMode, INITIAL_VIEW_MODES, viewModeOf } from "./view-modes";

test("最初は、どのファイルもプレビューで見せる", () => {
  expect(viewModeOf(INITIAL_VIEW_MODES, "README.md")).toBe("preview");
  expect(viewModeOf(INITIAL_VIEW_MODES, "settings.json")).toBe("preview");
});

test("選んだ表示は、ほかのファイルを開いても続く。設定の表示は変えない", () => {
  const modes = changeViewMode(INITIAL_VIEW_MODES, "README.md", "source");
  expect(viewModeOf(modes, "works/a.md")).toBe("source");
  expect(viewModeOf(modes, "settings.json")).toBe("preview");
});

test("設定をソースにしても、ほかのファイルの表示は変えない", () => {
  const modes = changeViewMode(INITIAL_VIEW_MODES, "settings.json", "source");
  expect(viewModeOf(modes, "settings.json")).toBe("source");
  expect(viewModeOf(modes, "README.md")).toBe("preview");
});
