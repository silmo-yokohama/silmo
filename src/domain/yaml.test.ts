// 仕様: SCR-common
import { expect, test } from "vitest";

import { field, scalar } from "./yaml";

test("YAML で別の意味に読まれる文字だけを、引用符で囲む", () => {
  for (const plain of ["開発", "https://example.com/a", "C#", "8名"]) {
    expect(scalar(plain)).toBe(plain);
  }
  for (const special of [
    ...["", "true", "No", "null", "~", "2024", "2024-04-01", "1e3", "0x1F"],
    ...[".inf", "- 始まり", "@始まり", "題: 中身", "題:", "a #b", "a "],
  ]) {
    expect(scalar(special)).toBe(`"${special}"`);
  }
  expect(scalar("a:\tb")).toBe('"a:\\tb"');
  expect(scalar("1行目\n2行目")).toBe('"1行目\\n2行目"');
});

test("並べる値は1行のリストにし、区切りに見える文字は引用符で守る", () => {
  expect(field("stack", ["Go", "a, b"])).toEqual(['stack: [Go, "a, b"]']);
});

test("中身のない項目は、行ごと出さない", () => {
  expect(field("client", undefined)).toEqual([]);
  expect(field("client", "")).toEqual([]);
  expect(field("phases", [])).toEqual([]);
});
