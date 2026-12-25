// 仕様: SCR-settings, SCR-legal
// 設計: ARC-guards
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";

import { DEFAULT_SETTINGS } from "@/domain/settings";

import { useSettings } from "./settings-store";
import { SettingsView } from "./SettingsView";

vi.mock("./settings-store", () => ({
  useSettings: vi.fn(),
  changeSetting: vi.fn(),
}));

/** 画面を描く。`changed` は、最初の値から変えた設定 */
function draw(changed: Partial<typeof DEFAULT_SETTINGS> = {}) {
  vi.mocked(useSettings).mockReturnValue({ ...DEFAULT_SETTINGS, ...changed });
  return renderToStaticMarkup(createElement(SettingsView));
}
afterEach(() => vi.resetAllMocks());

/** 見出しの文字だけを、並んだ順に返す */
const headings = (markup: string) =>
  [...markup.matchAll(/<h([23])[^>]*>(.*?)<\/h\1>/g)].map(
    ([, level, inner = ""]) =>
      // タグの外にある文字だけをつなぐ
      `${level} ${[...inner.matchAll(/(?:^|>)([^<]*)/g)].map(([, words]) => words).join("")}`,
  );

test("文字を打つ欄には、打った文字を Clarity に送らない印がある", () => {
  const fields = draw().match(
    /<(textarea|input(?![^>]*type="checkbox"))[^>]*>/g,
  );
  expect(fields).toHaveLength(1);
  expect(fields?.[0]).toContain('data-private="secret"');
});

test("4つの項目を、表示、エディタ、ターミナルに分けて並べる", () => {
  expect(headings(draw())).toEqual([
    "2 表示",
    "3 表示: 配色テーマ",
    "3 表示: 文字の大きさ",
    "2 エディタ",
    "3 エディタ: インデント",
    "2 ターミナル",
    "3 ターミナル: 起動演出",
  ]);
});

test("最初の値から変えた項目にだけ、印を付ける", () => {
  expect(draw()).not.toContain('data-changed="true"');

  const changed = draw({ theme: "light", bootAnimation: false });
  expect(changed.match(/data-changed="true"/g)).toHaveLength(2);
  expect(headings(changed).filter((name) => name.includes("変更済み"))).toEqual(
    ["3 表示: 配色テーマ（変更済み）", "3 ターミナル: 起動演出（変更済み）"],
  );
});

test("最初の値の選択肢に「（既定）」を付ける", () => {
  expect(draw({ theme: "light" }).match(/[^>]+（既定）/g)).toEqual([
    "ダーク（既定）",
    "14（既定）",
    "ファイルのまま（既定）",
  ]);
});
