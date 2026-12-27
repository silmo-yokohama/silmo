// 仕様: docs/development/workflow.md#版とリリースノート
import { describe, expect, test } from "vitest";

import {
  isValidTitle,
  latestVersion,
  nextVersion,
  releaseNote,
} from "./version.mjs";

describe("次の版", () => {
  test.each([
    ["大規模な修正は、大きい版", "feat!: 画面を全部作り直す", "3.0.0"],
    ["機能追加や画面追加は、中の版", "feat: 検索の画面を足す", "2.2.0"],
    ["不具合修正や機能変更は、小さい版", "fix: 並び順を直す", "2.1.4"],
    ["設定変更は、小さい版", "chore: 監視を替える", "2.1.4"],
    ["文書だけでも、小さい版", "docs: 手順を直す", "2.1.4"],
    [
      "部品の更新の PR も、小さい版",
      "chore(deps-dev): bump vitest from 4.1.12 to 5.1.2 (#154)",
      "2.1.4",
    ],
    ["形の違う題でも、小さい版を出す", "いろいろ直す", "2.1.4"],
  ])("%s", (_, title, expected) => {
    expect(nextVersion("2.1.3", [title])).toBe(expected);
  });

  test("題がいくつもあれば、いちばん大きい上げ方に合わせる", () => {
    expect(
      nextVersion("2.1.9", ["fix: 直す", "feat: 足す", "docs: 書く"]),
    ).toBe("2.2.0");
  });

  test("まだ1つも出していなければ、1.0.0", () => {
    expect(nextVersion(undefined, ["chore: 土台を作る"])).toBe("1.0.0");
  });
});

test.each([
  ["feat: 足す", true],
  ["feat!: 作り直す", true],
  ["chore(deps): bump next from 16.5.2 to 16.5.3", true],
  ["build(deps): bump next from 16.5.2 to 16.5.3", true],
  ["足す", false],
  ["feature: 足す", false],
  ["fix:足す", false],
  ["fix: ", false],
])("題「%s」の形は %s", (title, expected) => {
  expect(isValidTitle(title)).toBe(expected);
});

test("タグは数の大きさで比べ、版の形でないものは数えない", () => {
  expect(
    latestVersion(["v2.0.9", "v2.0.10", "v10", "v3.0.0-beta", "deploy", ""]),
  ).toBe("2.0.10");
  expect(latestVersion([""])).toBeUndefined();
});

describe("リリースノート", () => {
  test("PR ごとに題と、本文の箇条書きを並べる。箇条書きのほかの文は載せない", () => {
    expect(
      releaseNote(
        [
          {
            title: "docs: 手順を直す (#1)",
            body: "\n- docs: 手順を直す\n- docs: 名前を直す\n\nメモ",
          },
          { title: "fix: 並び順を直す (#2)", body: "\n- fix: 並び順を直す" },
        ],
        {},
        {},
      ),
    ).toBe(
      [
        "## 変わったこと",
        "",
        "- docs: 手順を直す (#1)",
        "  - docs: 名前を直す",
        "- fix: 並び順を直す (#2)",
        "",
      ].join("\n"),
    );
  });

  test("部品の版が変わっていれば、前と後の版を並べる", () => {
    const note = releaseNote(
      [{ title: "chore(deps): bump the group with 3 updates (#3)", body: "" }],
      {
        dependencies: { next: "16.5.2", old: "1.0.0", react: "19.2.3" },
        devDependencies: { "@types/node": "24.0.0" },
      },
      {
        dependencies: { next: "16.5.3", react: "19.2.3" },
        devDependencies: { "@types/node": "24.1.0", added: "2.0.0" },
      },
    );
    expect(note).toContain(
      [
        "## 部品の版",
        "",
        "- `@types/node` 24.0.0 → 24.1.0",
        "- `added` 2.0.0 を追加",
        "- `next` 16.5.2 → 16.5.3",
        "- `old` を削除",
        "",
      ].join("\n"),
    );
  });

  test("部品の名前を GitHub の呼びかけに、山かっこを HTML にしない。コードの形の中は変えない", () => {
    expect(
      releaseNote(
        [
          {
            title: "fix: @types/node と `npm i @types/react <名前>` と <title>",
            body: "",
          },
        ],
        {},
        {},
      ),
    ).toContain(
      "- fix: `@types/node` と `npm i @types/react <名前>` と &lt;title>\n",
    );
  });
});
