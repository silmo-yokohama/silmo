// 仕様: SCR-play
import { expect, test } from "vitest";

import {
  BUGFIX_BRANCHES,
  countProblems,
  filesOnlyOn,
  problemBadge,
} from "./branches";
import { listFiles } from "./files";

test("ファイルの名前は、ほかのファイルと重ならない", () => {
  const names = [
    ...listFiles([], [], true).map(({ file }) => file),
    ...BUGFIX_BRANCHES.flatMap((item) => item.files.map(({ file }) => file)),
  ];
  expect(new Set(names).size).toBe(names.length);
});

test("問題は、その行にある文を指し、1行に1つまでにする", () => {
  for (const { file, source, problems } of BUGFIX_BRANCHES.flatMap(
    (item) => item.files,
  )) {
    const lines = source.split("\n");
    for (const { line, text } of problems)
      expect(lines[line - 1], file).toContain(text);
    expect(new Set(problems.map(({ line }) => line)).size, file).toBe(
      problems.length,
    );
  }
});

test("ダミーのブランチは、仕様の表のとおり", () => {
  const table = BUGFIX_BRANCHES.map(({ name }) => [
    name,
    ...filesOnlyOn(name).map(({ file }) => file),
  ]);
  expect(table).toEqual([
    ["bugfix/mojibake", "縺ｯ縺倥ａ縺ｫ.md"],
    ["bugfix/merge-conflict", "README_BACKUP_4127.md"],
    ["bugfix/undefined", "undefined.ts"],
    ["bugfix/final", "skills_最終_v2_本当の最終.yml"],
  ]);
});

test("増えるファイルには住所がなく、実際のブランチでは何も増えない", () => {
  expect(filesOnlyOn("bugfix/final")).toMatchObject([{ path: null }]);
  expect(filesOnlyOn("main")).toEqual([]);
});

test("エラーと警告を分けて数える。ふだんのファイルには、どちらもない", () => {
  const problem = { line: 1, text: "", message: "", rule: "" };
  const files = [
    {
      file: "a.ts",
      path: null,
      problems: [
        { ...problem, level: "error" as const },
        { ...problem, level: "error" as const },
        { ...problem, level: "warning" as const },
      ],
    },
  ];
  expect(countProblems(files)).toEqual({ errors: 2, warnings: 1 });
  expect(countProblems(listFiles([], [], true))).toEqual({
    errors: 0,
    warnings: 0,
  });
});

test("ツリーの横の数は、9を超えたら 9+ にする", () => {
  expect([1, 9, 10].map(problemBadge)).toEqual(["1", "9", "9+"]);
});
