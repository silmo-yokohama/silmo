// 仕様: SCR-settings
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

import { expect, test, vi } from "vitest";

import { DEFAULT_SETTINGS, settingsSource } from "@/domain/settings";

import {
  APPEARANCE_SCRIPT,
  SETTINGS_KEY,
  TEXT_ZOOM,
} from "./appearance-script";

/** 残してある文を渡して動かし、画面にどう付いたかを返す */
function run(saved: string | null) {
  const root = {
    dataset: {} as Record<string, string>,
    style: { setProperty: vi.fn() },
  };
  runInNewContext(APPEARANCE_SCRIPT, {
    localStorage: {
      getItem: (key: string) => (key === SETTINGS_KEY ? saved : null),
    },
    document: { documentElement: root },
  });
  return {
    theme: root.dataset["theme"],
    sizes: root.style.setProperty.mock.calls,
  };
}

test("残した配色と文字の大きさを効かせる", () => {
  const saved = settingsSource({
    ...DEFAULT_SETTINGS,
    theme: "monokai",
    fontSize: 16,
  });
  expect(run(saved)).toEqual({
    theme: "monokai",
    sizes: [[TEXT_ZOOM, 16 / 14]],
  });
});

test.each([null, "{", "null"])("残したものが %j でも止まらない", (saved) => {
  expect(run(saved)).toEqual({ theme: undefined, sizes: [] });
});

test("もうない大きさは、効かせない", () => {
  expect(run('{"appearance.fontSize": 100}').sizes).toEqual([]);
});

test("ページの頭で動かす", () => {
  const layout = readFileSync(
    new URL("../../../app/layout.tsx", import.meta.url),
    "utf8",
  );
  const head = layout.split("<head>")[1]?.split("</head>")[0];
  expect(head).toContain("__html: APPEARANCE_SCRIPT");
});
