// 仕様: SCR-settings
import { describe, expect, test } from "vitest";

import {
  choiceOf,
  DEFAULT_SETTINGS,
  parseSettings,
  searchSettings,
  searchStatus,
  SETTING_ITEMS,
  settingsSource,
  type Settings,
  textZoom,
} from "./settings";

describe("設定を残して読む", () => {
  test("残した設定を、そのまま読める", () => {
    const settings: Settings = {
      theme: "dracula",
      fontSize: 18,
      indent: "tab",
      bootAnimation: false,
    };
    expect(parseSettings(settingsSource(settings))).toEqual(settings);
  });

  test.each([null, "", "{", "null", "[]", '"dark"'])(
    "%j は、最初の値にする",
    (source) => {
      expect(parseSettings(source)).toEqual(DEFAULT_SETTINGS);
    },
  );

  test("知らない値の項目だけを、最初の値にする", () => {
    const source = JSON.stringify({
      "appearance.theme": "purple",
      "appearance.fontSize": "18",
      "editor.indent": 4,
    });
    expect(parseSettings(source)).toEqual({ ...DEFAULT_SETTINGS, indent: 4 });
  });

  test("settings.json には、全部の項目を出す", () => {
    expect(JSON.parse(settingsSource(DEFAULT_SETTINGS))).toEqual({
      "appearance.theme": "dark",
      "appearance.fontSize": 14,
      "editor.indent": "auto",
      "terminal.bootAnimation": true,
    });
  });
});

test("選べるものは、仕様書の表と同じ", () => {
  expect(
    SETTING_ITEMS.map(({ category, title, choices }) => [
      category,
      title,
      choices.map(({ label }) => label),
    ]),
  ).toEqual([
    ["表示", "配色テーマ", ["ダーク", "ライト", "Monokai", "Dracula"]],
    ["表示", "文字の大きさ", ["12", "14", "16", "18"]],
    [
      "エディタ",
      "インデント",
      ["ファイルのまま", "スペース2つ", "スペース4つ", "タブ"],
    ],
    ["ターミナル", "起動演出", ["オン", "オフ"]],
  ]);
});

test("どの設定も、最初の値が選択肢にある", () => {
  for (const { id, choices } of SETTING_ITEMS) {
    expect(choices.map(({ value }) => value)).toContain(DEFAULT_SETTINGS[id]);
  }
});

test("画面の欄の文字を、選択肢の値に戻す", () => {
  const chosen = (id: keyof Settings, text: string) => {
    const item = SETTING_ITEMS.find((setting) => setting.id === id);
    return item && choiceOf<keyof Settings>(item, text);
  };
  expect(chosen("fontSize", "18")).toBe(18);
  expect(chosen("bootAnimation", "false")).toBe(false);
  expect(chosen("indent", "tab")).toBe("tab");
  expect(chosen("theme", "purple")).toBeUndefined();
});

test("文字の大きさは、最初の14を1倍とする", () => {
  expect(textZoom(14)).toBe(1);
  expect(textZoom(18)).toBe(18 / 14);
});

describe("設定を探す", () => {
  const found = (query: string) => searchSettings(query).map(({ id }) => id);

  test("何も打たなければ、全部を出す", () => {
    expect(found(" ")).toEqual([
      "theme",
      "fontSize",
      "indent",
      "bootAnimation",
    ]);
  });

  test.each([
    ["配色", ["theme"]],
    ["DRACULA", ["theme"]],
    ["文字 ターミナル", ["fontSize"]],
    // 分類の名前にも当たる
    ["ターミナル", ["fontSize", "bootAnimation"]],
    // 全角で打っても探せる
    ["ｄｒａｃｕｌａ", ["theme"]],
    ["１６", ["fontSize"]],
    ["editor.", ["indent"]],
    ["ない設定", []],
  ])("「%s」で %j が残る", (query, ids) => {
    expect(found(query)).toEqual(ids);
  });
});

test.each([
  ["", 4, ""],
  [" ", 4, ""],
  ["配色", 1, "1件の設定"],
  ["ない設定", 0, "当てはまる設定はありません。"],
])("「%s」で %d件のとき、「%s」と伝える", (query, found, status) => {
  expect(searchStatus(query, found)).toBe(status);
});
