// 仕様: 全体
import { expect, test } from "vitest";

import { parseMarkdown } from "./parse";

test("空の行で区切った見出しと段落を読み分け、段落の中の改行は残す", () => {
  expect(parseMarkdown("# 題\n\n## 節\n\n1行目\n2行目\n")).toEqual([
    { tag: "h1", content: ["題"] },
    { tag: "h2", content: ["節"] },
    { tag: "p", content: ["1行目\n2行目"] },
  ]);
});

test("リンクの前と後の文字を残す", () => {
  expect(
    parseMarkdown("前[名前](a.md)と[外](https://example.com/b)後"),
  ).toEqual([
    {
      tag: "p",
      content: [
        "前",
        { text: "名前", href: "a.md" },
        "と",
        { text: "外", href: "https://example.com/b" },
        "後",
      ],
    },
  ]);
});

test("HTML と、使わない書き方は、ただの文字として残す", () => {
  for (const text of ["<script>alert(1)</script>", "### 題", "#題", "- 1"]) {
    expect(parseMarkdown(text)).toEqual([{ tag: "p", content: [text] }]);
  }
});

test("中身がなければ、何も出さない", () => {
  expect(parseMarkdown("\n\n")).toEqual([]);
});
