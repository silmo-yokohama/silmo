// 仕様: SCR-common
import { describe, expect, test } from "vitest";

import { addTab, closeTab, isClosable } from "./tabs";

test("開いたファイルは右端に足し、もう開いているファイルは並びを変えない", () => {
  expect(addTab(["README.md"], "TERMS.md")).toEqual(["README.md", "TERMS.md"]);
  expect(addTab(["README.md", "TERMS.md"], "README.md")).toEqual([
    "README.md",
    "TERMS.md",
  ]);
});

describe("タブを閉じる", () => {
  const tabs = ["a.md", "b.md", "c.md"];

  test("前に出ているタブを閉じたら、左隣を開く", () => {
    expect(closeTab(tabs, "c.md", "c.md")).toEqual({
      tabs: ["a.md", "b.md"],
      current: "b.md",
    });
  });

  test("左隣がなければ、右隣を開く", () => {
    expect(closeTab(tabs, "a.md", "a.md")).toEqual({
      tabs: ["b.md", "c.md"],
      current: "b.md",
    });
  });

  test("後ろのタブを閉じても、前に出ているファイルは変わらない", () => {
    expect(closeTab(tabs, "c.md", "a.md")).toEqual({
      tabs: ["b.md", "c.md"],
      current: "c.md",
    });
  });

  test("前のタブを続けて閉じると、1つずつ左隣へ移る", () => {
    const first = closeTab(tabs, "c.md", "c.md");
    expect(closeTab(first.tabs, first.current, "b.md")).toEqual({
      tabs: ["a.md"],
      current: "a.md",
    });
  });

  test("1つも残らなければ README.md を開く。見つからない住所を開いていたときも同じ", () => {
    const empty = { tabs: [], current: "README.md" };
    expect(closeTab(["a.md"], "a.md", "a.md")).toEqual(empty);
    expect(closeTab(["a.md"], "nothing", "a.md")).toEqual(empty);
  });
});

test("× は、README.md だけのときに出さない", () => {
  expect(isClosable(["README.md"], "README.md")).toBe(false);
  expect(isClosable(["TERMS.md"], "TERMS.md")).toBe(true);
  expect(isClosable(["README.md", "TERMS.md"], "README.md")).toBe(true);
});
