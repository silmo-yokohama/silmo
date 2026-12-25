// 仕様: SCR-settings
import { describe, expect, test } from "vitest";

import type { Language } from "./files";
import { reindentFile } from "./indent";

const YAML = `services:
  silmo:
    ports:
      - name: web
        port: 443
      - name: db

volumes:
  career:
`;

const yaml = (source: string) => ({ source, language: "yaml" as const });

describe("字下げをそろえる", () => {
  test("ファイルのままなら、何も変えない", () => {
    expect(reindentFile(yaml(YAML), "auto")).toBe(YAML);
  });

  test("スペース2つのファイルは、スペース2つを選んでも変わらない", () => {
    expect(reindentFile(yaml(YAML), 2)).toBe(YAML);
  });

  test("スペース4つに広げても、`- ` のあとに続く項目は縦にそろう", () => {
    expect(reindentFile(yaml(YAML), 4)).toBe(`services:
    silmo:
        ports:
            - name: web
              port: 443
            - name: db

volumes:
    career:
`);
  });

  test("空の行を挟んでも、続きの字下げは変わらない", () => {
    expect(reindentFile(yaml("a:\n  b:\n    c: 1\n\n    d: 2\n"), 4)).toBe(
      "a:\n    b:\n        c: 1\n\n        d: 2\n",
    );
  });

  test("`- ` の幅に合わせるのは、YAMLだけ", () => {
    const source = "a = [\n  - 1,\n    2,\n]\n";
    expect(reindentFile({ source, language: "typescript" }, 4)).toBe(
      "a = [\n    - 1,\n        2,\n]\n",
    );
  });

  test("タブにする", () => {
    expect(reindentFile(yaml("a:\n  b:\n    c: 1\n"), "tab")).toBe(
      "a:\n\tb:\n\t\tc: 1\n",
    );
  });

  test("スペース4つのファイルを、2つに縮める", () => {
    const source = "for (;;) {\n    if (a)\n        b();\n    c();\n}\n";
    expect(reindentFile({ source, language: "typescript" }, 2)).toBe(
      "for (;;) {\n  if (a)\n    b();\n  c();\n}\n",
    );
  });

  test("空のファイルは、空のまま", () => {
    expect(reindentFile(yaml(""), 4)).toBe("");
  });
});

describe("字下げを変えないファイル", () => {
  const source = "a:\n  b: 1\n";
  const problem = {
    level: "error",
    line: 2,
    text: "  b",
    message: "だめ",
    rule: "rule",
  } as const;

  test.each<[string, Language, (typeof problem)[] | undefined]>([
    ["Markdown", "markdown", undefined],
    ["エラーの波線が付くファイル", "yaml", [problem]],
  ])("%s", (_, language, problems) => {
    expect(reindentFile({ source, language, problems }, 4)).toBe(source);
  });
});
