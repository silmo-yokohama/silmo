// 仕様: SCR-common, SCR-play, SCR-settings
import { describe, expect, test } from "vitest";

import {
  breadcrumb,
  findByPath,
  languageOf,
  listFiles,
  listPages,
  projectFile,
  titleOf,
  toEntry,
  toHref,
  toPath,
  toTree,
  workFile,
} from "./files";

const entries: Parameters<typeof listFiles> = [
  [
    { id: "item10", title: "十" },
    { id: "Item2", title: "二" },
  ],
  [{ id: "app", name: "見本のアプリ" }],
];
const files = listFiles(...entries);

describe("ファイルの道筋と住所", () => {
  test.each([
    ["README.md", "/"],
    ["CONTACT.md", "/contact"],
    ["works/README.md", "/works"],
    ["works/ec-renewal.md", "/works/ec-renewal"],
    ["projects/README.md", "/projects"],
    ["skills.yml", "/skills.yml"],
    ["learning.md", "/learning"],
    ["PRIVACY.md", "/privacy"],
    ["TERMS.md", "/terms"],
  ])("%s の住所は %s", (file, path) => {
    expect(toPath(file)).toBe(path);
  });

  test("ID の大文字と小文字は、住所でも変えない", () => {
    expect(toPath("works/aB-c.md")).toBe("/works/aB-c");
  });

  test("住所からファイルが見つかる。/readme は / と同じファイルを開く", () => {
    expect(findByPath(files, "/works/item10")?.file).toBe("works/item10.md");
    expect(findByPath(files, "/")?.file).toBe("README.md");
    expect(findByPath(files, "/readme")?.file).toBe("README.md");
  });

  test("ない住所では、何も見つからない", () => {
    expect(findByPath(files, "/works/nothing")).toBeUndefined();
    expect(findByPath(files, "/works/")).toBeUndefined();
  });

  test("違うファイルの住所は重ならない", () => {
    const pages = listPages(...entries);
    expect(new Set(pages.map(({ path }) => path)).size).toBe(pages.length);
  });

  test("遊びのファイルと設定には、住所がない", () => {
    const names = listPages(...entries).map(({ file }) => file);
    const others = files.filter(({ file }) => !names.includes(file));
    expect(others).toEqual(
      [
        "compose.yaml",
        "Dockerfile",
        "package.json",
        ".gitignore",
        "_script/soreppoi.py",
        "_script/neko.py",
        "settings.json",
      ].map((file) => ({ file, path: null })),
    );
    expect(findByPath(files, "/package.json")).toBeUndefined();
    expect(findByPath(files, "/settings.json")).toBeUndefined();
  });
});

describe("1件ずつのファイル", () => {
  test("道筋から、どの1件かが分かる", () => {
    expect(toEntry(workFile("aB-c"))).toEqual({ folder: "works", id: "aB-c" });
    expect(toEntry(projectFile("app"))).toEqual({
      folder: "projects",
      id: "app",
    });
  });

  test.each([
    "README.md",
    "works/README.md",
    "works/.md",
    "works/a.yml",
    "works/a/b.md",
    "works",
    "blogs/a.md",
    "",
  ])("%j は、1件のファイルではない", (file) => {
    expect(toEntry(file)).toBeUndefined();
  });
});

test("本文の上に出す道筋は、サイトの名前から始める", () => {
  expect(breadcrumb("works/a.md")).toBe("silmo › works › a.md");
});

test("設定は、ソースを見せているときのほかは「設定」と出す。ほかのファイルは道筋のまま出す", () => {
  expect(titleOf("settings.json")).toBe("設定");
  expect(titleOf("settings.json", "preview")).toBe("設定");
  expect(titleOf("settings.json", "source")).toBe("settings.json");
  expect(titleOf("works/a.md")).toBe("works/a.md");
});

describe("ツリー", () => {
  const names = (tree: ReturnType<typeof toTree>) =>
    tree.map((node) => (node.type === "folder" ? node.name : node.item.file));

  test("フォルダを先に置き、大文字と小文字を分けずに名前順に並べる。README.md だけは一番上に置き、設定は並べない", () => {
    expect(names(toTree(files))).toEqual([
      "_script",
      "projects",
      "works",
      "README.md",
      ".gitignore",
      "compose.yaml",
      "CONTACT.md",
      "Dockerfile",
      "learning.md",
      "package.json",
      "PRIVACY.md",
      "skills.yml",
      "TERMS.md",
    ]);
  });

  test("フォルダの中も同じ並びにする", () => {
    const works = toTree(files).find(
      (node) => node.type === "folder" && node.name === "works",
    );
    expect(works).toMatchObject({
      children: [
        { file: "works/README.md" },
        { file: "works/Item2.md" },
        { file: "works/item10.md" },
      ],
    });
  });

  test("業務経歴と個人開発が1件もなくても、一覧のファイルは残る", () => {
    expect(names(toTree(listFiles([], []))).slice(0, 3)).toEqual([
      "_script",
      "projects",
      "works",
    ]);
  });
});

test("文のリンクは、サイトの中なら画面の住所にし、外の住所はそのまま使う", () => {
  expect(toHref("CONTACT.md")).toBe("/contact");
  expect(toHref("https://example.com/a.md")).toBe("https://example.com/a.md");
});

test.each([
  ["works/a.md", "markdown"],
  ["skills.yml", "yaml"],
  ["compose.yaml", "yaml"],
  ["package.json", "json"],
  ["_script/neko.py", "python"],
  ["Dockerfile", "docker"],
  ["undefined.ts", "typescript"],
  [".gitignore", "text"],
])("%s の種類は %s", (file, language) => {
  expect(languageOf(file)).toBe(language);
});
