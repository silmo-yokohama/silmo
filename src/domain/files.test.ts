// 仕様: SCR-common, SCR-readme, SCR-extensions, SCR-learning, SCR-agents, SCR-play, SCR-settings
import { describe, expect, test } from "vitest";

import {
  breadcrumb,
  entryFolderOf,
  filesIn,
  findByPath,
  fullTabNameOf,
  languageOf,
  listFiles,
  listPages,
  projectFile,
  tabNameOf,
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
  true,
];
const files = listFiles(...entries);

describe("ファイルの道筋と住所", () => {
  test.each([
    ["README.md", "/"],
    ["docs/CONTACT.md", "/contact"],
    ["works/README.md", "/works"],
    ["works/ec-renewal.md", "/works/ec-renewal"],
    ["projects/README.md", "/projects"],
    ["docs/skills.yml", "/skills.yml"],
    ["docs/learning.md", "/learning"],
    ["docs/PRIVACY.md", "/privacy"],
    ["docs/TERMS.md", "/terms"],
    ["AGENTS.md", "/agents"],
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

  test("Vercel がトップを作り直すときの /index でも、README を開く", () => {
    expect(findByPath(files, "/index")?.file).toBe("README.md");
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
        "docker-compose.yaml",
        "Dockerfile",
        "package.json",
        ".gitignore",
        "_script/soreppoi.ts",
        "_script/neko.ts",
        "settings.json",
      ].map((file) => ({ file, path: null })),
    );
    expect(findByPath(files, "/package.json")).toBeUndefined();
    expect(findByPath(files, "/settings.json")).toBeUndefined();
  });
});

describe("業務経歴と個人開発のファイル", () => {
  test("どちらのまとまりかが分かる。一覧のファイルも含む", () => {
    expect(entryFolderOf("works/README.md")).toBe("works");
    expect(entryFolderOf("works/item10.md")).toBe("works");
    expect(entryFolderOf("projects/app.md")).toBe("projects");
    expect(entryFolderOf("docs/CONTACT.md")).toBeUndefined();
    expect(entryFolderOf("README.md")).toBeUndefined();
  });

  test("タブには、まとまりの名前と題を出す。一覧は、まとまりの名前だけにする", () => {
    const tabName = (file: string) =>
      tabNameOf(files.find((item) => item.file === file)!);
    expect(tabName("works/item10.md")).toBe("業務経歴: 十");
    expect(tabName("projects/app.md")).toBe("個人開発: 見本のアプリ");
    expect(tabName("works/README.md")).toBe("業務経歴");
    expect(tabName("projects/README.md")).toBe("個人開発");
    expect(tabName("docs/CONTACT.md")).toBe("CONTACT.md");
    expect(tabName("settings.json")).toBe("設定");
  });

  test("題の分からない1件のタブは、まとまりの名前だけにする", () => {
    expect(tabNameOf({ file: "works/x.md", path: null })).toBe("業務経歴");
  });

  test("タブを読み上げる名前には、フォルダも付ける。業務経歴は、見える名前と同じにする", () => {
    const fullName = (file: string) =>
      fullTabNameOf(files.find((item) => item.file === file)!);
    expect(fullName("docs/CONTACT.md")).toBe("docs/CONTACT.md");
    expect(fullName("works/item10.md")).toBe("業務経歴: 十");
    expect(fullName("settings.json")).toBe("設定");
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

  test("フォルダを先に置き、大文字と小文字を分けずに名前順に並べる。README.md と AGENTS.md だけは、この順でファイルの一番上に置く。設定、業務経歴、個人開発は並べない", () => {
    expect(names(toTree(files))).toEqual([
      "_script",
      "docs",
      "README.md",
      "AGENTS.md",
      ".gitignore",
      "docker-compose.yaml",
      "Dockerfile",
      "package.json",
    ]);
  });

  test("フォルダの中も同じ並びにする", () => {
    const docs = toTree(files).find(
      (node) => node.type === "folder" && node.name === "docs",
    );
    expect(docs).toMatchObject({
      children: [
        { file: "docs/CONTACT.md" },
        { file: "docs/learning.md" },
        { file: "docs/PRIVACY.md" },
        { file: "docs/skills.yml" },
        { file: "docs/TERMS.md" },
      ],
    });
  });

  test("学習の記録が1件もなければ、そのファイルだけがなくなる", () => {
    const [works, projects] = entries;
    const without = listFiles(works, projects, false);
    expect(without).toEqual(
      files.filter(({ file }) => file !== "docs/learning.md"),
    );
    expect(without).toHaveLength(files.length - 1);
    expect(findByPath(without, "/learning")).toBeUndefined();
  });

  test("ツリーに並べない業務経歴も、フォルダを選べば同じ並びで出せる", () => {
    expect(filesIn(files, "works").map(({ file }) => file)).toEqual([
      "works/README.md",
      "works/Item2.md",
      "works/item10.md",
    ]);
  });

  test("業務経歴と個人開発が1件もなくても、一覧のファイルは残る", () => {
    const empty = listFiles([], [], true);
    for (const folder of ["works", "projects"])
      expect(filesIn(empty, folder)).toMatchObject([
        { file: `${folder}/README.md`, path: `/${folder}` },
      ]);
  });
});

test("文のリンクは、サイトの中なら画面の住所にし、外の住所はそのまま使う", () => {
  expect(toHref("CONTACT.md")).toBe("/contact");
  expect(toHref("docs/CONTACT.md")).toBe("/contact");
  expect(toHref("projects/aB-c.md")).toBe("/projects/aB-c");
  expect(toHref("https://example.com/a.md")).toBe("https://example.com/a.md");
});

test.each([
  "//example.com",
  "/\\example.com",
  "\\\\example.com",
  "/projects/a",
  "javascript:alert(1)",
  "http://example.com",
])(
  "外へ飛びうる形と、決まりにない形の行き先は、リンクにしない（%s）",
  (link) => {
    expect(toHref(link)).toBeUndefined();
  },
);

test.each([
  ["works/a.md", "markdown"],
  ["skills.yml", "yaml"],
  ["docker-compose.yaml", "yaml"],
  ["package.json", "json"],
  ["_script/neko.ts", "typescript"],
  ["Dockerfile", "docker"],
  ["undefined.ts", "typescript"],
  [".gitignore", "text"],
])("%s の種類は %s", (file, language) => {
  expect(languageOf(file)).toBe(language);
});
