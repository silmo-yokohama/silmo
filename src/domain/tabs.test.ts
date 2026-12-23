// 仕様: SCR-common
// 設計: ARC-pages
import { describe, expect, test } from "vitest";

import { addTab, closeTab, isClosable, openTab } from "./tabs";

/** 移り終わっていて、`current` が前に出ている */
const still = (tabs: string[], current: string) => ({
  tabs,
  current,
  target: current,
  addressLeft: false,
});

/** リンクを押して、`target` へ移っている途中 */
const moving = (tabs: string[], current: string, target: string) => ({
  tabs,
  current,
  target,
  addressLeft: false,
});

/** 戻る・進むで、`target` へ移っている途中。行き先のタブは、押したときに足してある */
const goingBack = (tabs: string[], current: string, target: string) => ({
  tabs: addTab(tabs, target),
  current,
  target,
  addressLeft: true,
});

describe("ファイルを開く", () => {
  test("右端にタブを足して、その住所へ移る", () => {
    expect(openTab(still(["README.md"], "README.md"), "a.md")).toEqual({
      tabs: ["README.md", "a.md"],
      target: "a.md",
      move: "push",
    });
  });

  test("もう開いているファイルは、並びを変えずに前に出す", () => {
    expect(openTab(still(["a.md", "b.md"], "b.md"), "a.md")).toEqual({
      tabs: ["a.md", "b.md"],
      target: "a.md",
      move: "push",
    });
  });

  test("前に出ているファイルを開いても、何も変わらない", () => {
    expect(openTab(still(["a.md"], "a.md"), "a.md")).toEqual({
      tabs: ["a.md"],
      target: "a.md",
      move: "none",
    });
  });

  test("ほかのファイルへ移っている途中に、前に出ているファイルを開くと、移るのをやめる", () => {
    const state = moving(["a.md", "b.md"], "a.md", "b.md");
    expect(openTab(state, "a.md")).toMatchObject({
      target: "a.md",
      move: "replace",
    });
  });

  test("戻る・進むの途中でやめるときは、行き先の履歴を消さずに、今のファイルへ戻る", () => {
    expect(openTab(goingBack(["a.md"], "a.md", "b.md"), "a.md")).toMatchObject({
      target: "a.md",
      move: "push",
    });
  });
});

describe("タブを閉じる", () => {
  const tabs = ["a.md", "b.md", "c.md"];

  test("前に出ているタブを閉じたら、左隣を開く", () => {
    expect(closeTab(still(tabs, "c.md"), "c.md")).toEqual({
      tabs: ["a.md", "b.md"],
      target: "b.md",
      move: "push",
    });
  });

  test("左隣がなければ、右隣を開く", () => {
    expect(closeTab(still(tabs, "a.md"), "a.md")).toEqual({
      tabs: ["b.md", "c.md"],
      target: "b.md",
      move: "push",
    });
  });

  test("後ろのタブを閉じても、前に出ているファイルは変わらない", () => {
    expect(closeTab(still(tabs, "c.md"), "a.md")).toEqual({
      tabs: ["b.md", "c.md"],
      target: "c.md",
      move: "none",
    });
  });

  test("移り終わる前に続けて閉じても、1つずつ左隣へ移る。閉じたタブは戻らない", () => {
    const state = still(tabs, "c.md");
    const first = closeTab(state, "c.md");
    expect(closeTab({ ...state, ...first }, "b.md")).toEqual({
      tabs: ["a.md"],
      target: "a.md",
      move: "push",
    });
  });

  test("移っている途中に、移り先のタブを閉じると、その左隣を開く", () => {
    expect(closeTab(moving(tabs, "a.md", "b.md"), "b.md")).toEqual({
      tabs: ["a.md", "c.md"],
      target: "a.md",
      move: "replace",
    });
  });

  test("戻る・進むの途中で、1つだけ開いていたタブを閉じても、行き先へ移り続ける", () => {
    expect(closeTab(goingBack(["a.md"], "a.md", "b.md"), "a.md")).toEqual({
      tabs: ["b.md"],
      target: "b.md",
      move: "none",
    });
  });

  test("1つも残らなければ README.md を開く。見つからない住所を開いていたときも同じ", () => {
    const readme = { tabs: ["README.md"], target: "README.md", move: "push" };
    expect(closeTab(still(["a.md"], "a.md"), "a.md")).toEqual(readme);
    expect(closeTab(still(["a.md"], "ない"), "a.md")).toEqual(readme);
  });

  test("見つからない住所を開いているとき、ほかのタブが残るなら移らない", () => {
    expect(closeTab(still(["a.md", "b.md"], "ない"), "a.md")).toEqual({
      tabs: ["b.md"],
      target: "ない",
      move: "none",
    });
  });
});

test("× は、README.md だけのときに出さない", () => {
  expect(isClosable(["README.md"], "README.md")).toBe(false);
  expect(isClosable(["TERMS.md"], "TERMS.md")).toBe(true);
  expect(isClosable(["README.md", "TERMS.md"], "README.md")).toBe(true);
});
