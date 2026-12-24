// 仕様: SCR-common, SCR-work, SCR-skills, SCR-play
import { expect, test } from "vitest";

import { highlight, markText, type CodeLanguage } from "./highlight";

/** 仕様書のソース表示の見本に出てくる書き方を、ひととおり入れた文 */
const MARKDOWN = [
  "---",
  "id: ec-renewal",
  'period: { start: 2024-04, end: "2025-03" }',
  "team_size: 8",
  "stack:",
  '  frontend: [Next.js, "a, b"]',
  "repo: https://example.com/a",
  "---",
  "",
  "# 題",
  "- problem: 遅い",
  "- [名前](a.md) `x` **y**",
  "> 引用",
  "",
].join("\n");

const YAML = "# メモ\nfrontend:\n  - name: C#\n    level: 5\n";

test.each<[string, CodeLanguage, string]>([
  ["Markdown", "markdown", MARKDOWN],
  ["YAML", "yaml", YAML],
  ["閉じていない引用符と括弧", "yaml", 'a: ["b, {c\n'],
  ["終わりのない頭の印", "markdown", "---\na: b\n"],
  ["空の文", "markdown", "\n"],
  ["JSON", "json", '{\n  "a": ["b\\"c", -1.5, true]\n}\n'],
  ["TypeScript", "typescript", "const a: number = 'b // c'; // d\n"],
  ["Dockerfile", "docker", "# メモ\nRUN a && \\\n    b\n"],
  ["ただの文", "text", "# メモ\nnode_modules/\n"],
])("%s を色分けしても、文字は1つも変わらない", (_, language, source) => {
  const text = highlight(source, language)
    .map((line) => line.map((token) => token.text).join(""))
    .join("\n");
  expect(`${text}\n`).toBe(source);
});

const colored = (source: string, language: CodeLanguage, line: number) =>
  highlight(source, language)
    .at(line)
    ?.filter(({ kind }) => kind !== "text")
    .map(({ kind, text }) => [kind, text]);

test("YAML は、項目の名前、文字、数字、コメントを見分ける", () => {
  expect(colored(YAML, "yaml", 0)).toEqual([["comment", "# メモ"]]);
  expect(colored(YAML, "yaml", 2)).toEqual([
    ["key", "name"],
    ["string", "C#"],
  ]);
  expect(colored(YAML, "yaml", 3)).toEqual([
    ["key", "level"],
    ["number", "5"],
  ]);
});

test("Markdown の頭の --- の間は、YAML として色分けする", () => {
  expect(colored(MARKDOWN, "markdown", 0)).toEqual([["comment", "---"]]);
  expect(colored(MARKDOWN, "markdown", 2)).toEqual([
    ["key", "period"],
    ["key", "start"],
    ["string", "2024-04"],
    ["key", "end"],
    ["string", '"2025-03"'],
  ]);
  // 値の途中のコロンでは切らない
  expect(colored(MARKDOWN, "markdown", 6)).toEqual([
    ["key", "repo"],
    ["string", "https://example.com/a"],
  ]);
});

test("Markdown は、見出し、項目の名前、リンク、コード、強調、引用を見分ける", () => {
  expect(colored(MARKDOWN, "markdown", 9)).toEqual([["heading", "# 題"]]);
  expect(colored(MARKDOWN, "markdown", 10)).toEqual([["key", "problem"]]);
  expect(colored(MARKDOWN, "markdown", 11)).toEqual([
    ["string", "[名前]"],
    ["link", "(a.md)"],
    ["string", "`x`"],
    ["key", "**y**"],
  ]);
  expect(colored(MARKDOWN, "markdown", 12)).toEqual([["comment", "> 引用"]]);
});

test("JSON、TypeScript、Dockerfile は、語とコメントと文字を見分ける", () => {
  expect(colored('  "a": "b", 1', "json", 0)).toEqual([
    ["key", '"a"'],
    ["string", '"b"'],
    ["number", "1"],
  ]);
  expect(colored('await sleep("a // b"); // 1', "typescript", 0)).toEqual([
    ["key", "await"],
    ["string", '"a // b"'],
    ["comment", "// 1"],
  ]);
  expect(colored("const a = 'b // c'; // d", "typescript", 0)).toEqual([
    ["key", "const"],
    ["string", "'b // c'"],
    ["comment", "// d"],
  ]);
  expect(colored("#!/usr/bin/env node", "typescript", 0)).toEqual([
    ["comment", "#!/usr/bin/env node"],
  ]);
  expect(colored("RUN a", "docker", 0)).toEqual([["key", "RUN"]]);
  expect(colored("    learn css", "docker", 0)).toEqual([]);
  expect(colored("# a", "text", 0)).toEqual([["comment", "# a"]]);
});

test("波線を引く所は、色の切れ目をまたいでも、文字を変えずに切り分ける", () => {
  const [tokens = []] = highlight("const a = 1;", "typescript");
  const parts = markText(tokens, "t a = 1");
  expect(parts.map(({ text }) => text).join("")).toBe("const a = 1;");
  const marked = parts.filter((part) => part.marked);
  expect(marked.map(({ kind, text }) => [kind, text])).toEqual([
    ["key", "t"],
    ["text", " a = "],
    ["number", "1"],
  ]);
  expect(markText(tokens, "ない").some((part) => part.marked)).toBe(false);
  expect(
    markText(tokens, "").map(({ kind, text }) => ({ kind, text })),
  ).toEqual(tokens);
});
