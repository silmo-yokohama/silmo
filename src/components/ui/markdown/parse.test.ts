// 仕様: 全体
import { expect, test } from "vitest";

import { parseMarkdown, parseParagraphs } from "./parse";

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

test("続けて並べた項目は、番号の付いたものと付かないものを分けて、箇条書きにする", () => {
  expect(parseMarkdown("1. [名前](a.md): 説明\n2. 二\n\n- 甲\n- 乙")).toEqual([
    {
      tag: "ol",
      items: [[{ text: "名前", href: "a.md" }, ": 説明"], ["二"]],
    },
    { tag: "ul", items: [["甲"], ["乙"]] },
  ]);
});

test("箇条書きでない行が混じった段落は、ただの文字として残す", () => {
  for (const text of ["前置き\n- 甲", "- 甲\n1. 乙", "-甲"]) {
    expect(parseMarkdown(text)).toEqual([{ tag: "p", content: [text] }]);
  }
});

test("HTML と、使わない書き方は、ただの文字として残す", () => {
  for (const text of ["<script>alert(1)</script>", "### 題", "#題"]) {
    expect(parseMarkdown(text)).toEqual([{ tag: "p", content: [text] }]);
  }
});

test("中身がなければ、何も出さない", () => {
  expect(parseMarkdown("\n\n")).toEqual([]);
});

test("段落だけの読み取りは、リンクを読み、見出しと箇条書きの印は文字のまま残す", () => {
  expect(parseParagraphs("前[名前](a.md)\n\n# 題\n\n- 甲\n- 乙\n")).toEqual([
    ["前", { text: "名前", href: "a.md" }],
    ["# 題"],
    ["- 甲\n- 乙"],
  ]);
});
