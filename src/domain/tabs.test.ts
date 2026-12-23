// 仕様: SCR-common, SCR-play
// 設計: ARC-pages
import { describe, expect, test } from "vitest";

import * as rules from "./tabs";

const { addTab, isClosable } = rules;

/** `.play` で終わるファイルを、住所のないものにする */
const hasAddress = (file: string) => !file.endsWith(".play");

type State = Parameters<typeof rules.openTab>[0];

const openTab = (state: State, file: string) =>
  rules.openTab(state, file, hasAddress);
const closeTab = (state: State, file: string) =>
  rules.closeTab(state, file, hasAddress);
const dropTabs = (state: State, ...files: string[]) =>
  rules.dropTabs(state, files, hasAddress);

/** 移り終わっていて、`page` が前に出ている */
const still = (tabs: string[], page: string): State => ({
  tabs,
  page,
  cover: undefined,
  target: page,
  addressLeft: false,
});

/** `page` の手前に、住所のない `cover` を出している */
const covered = (tabs: string[], page: string, cover: string): State => ({
  ...still(tabs, page),
  cover,
  target: cover,
});

/** リンクを押して、`target` へ移っている途中 */
const moving = (tabs: string[], page: string, target: string): State => ({
  ...still(tabs, page),
  target,
});

/** 戻る・進むで、`target` へ移っている途中。行き先のタブは、押したときに足してある */
const goingBack = (tabs: string[], page: string, target: string): State => ({
  ...moving(addTab(tabs, target), page, target),
  addressLeft: true,
});

describe("ファイルを開く", () => {
  test("右端にタブを足して、その住所へ移る", () => {
    expect(openTab(still(["README.md"], "README.md"), "a.md")).toEqual({
      tabs: ["README.md", "a.md"],
      target: "a.md",
      move: "open",
    });
  });

  test("もう開いているファイルは、並びを変えずに前に出す", () => {
    expect(openTab(still(["a.md", "b.md"], "b.md"), "a.md")).toEqual({
      tabs: ["a.md", "b.md"],
      target: "a.md",
      move: "open",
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
      move: "stay",
    });
  });

  test("戻る・進むの途中でやめるときは、行き先の履歴を消さずに、今のファイルへ戻る", () => {
    expect(openTab(goingBack(["a.md"], "a.md", "b.md"), "a.md")).toMatchObject({
      target: "a.md",
      move: "return",
    });
  });
});

describe("住所のないファイル", () => {
  test("開いても移らず、今の住所のまま手前に出す", () => {
    expect(openTab(still(["a.md"], "a.md"), "x.play")).toEqual({
      tabs: ["a.md", "x.play"],
      cover: "x.play",
      target: "x.play",
      move: "none",
    });
  });

  test("後ろのページのタブを押すと、移らずに、手前のファイルをどける", () => {
    const state = covered(["a.md", "x.play"], "a.md", "x.play");
    expect(openTab(state, "a.md")).toEqual({
      tabs: ["a.md", "x.play"],
      cover: undefined,
      target: "a.md",
      move: "none",
    });
  });

  test("ほかの住所へ移るときは、移り終わるまで手前に出しておく", () => {
    const state = covered(["a.md", "x.play"], "a.md", "x.play");
    expect(openTab(state, "b.md")).toMatchObject({
      cover: "x.play",
      target: "b.md",
      move: "open",
    });
  });

  test("移っている途中に開くと、移るのをやめて手前に出す。戻る・進むの途中なら、今の住所を足して戻る", () => {
    expect(openTab(moving(["a.md"], "a.md", "b.md"), "x.play")).toMatchObject({
      cover: "x.play",
      move: "stay",
    });
    expect(
      openTab(goingBack(["a.md"], "a.md", "b.md"), "x.play"),
    ).toMatchObject({ cover: "x.play", move: "return" });
  });

  test("閉じると、左隣が後ろのページなら移らない。ほかのファイルなら、その住所へ移る", () => {
    expect(
      closeTab(covered(["a.md", "x.play"], "a.md", "x.play"), "x.play"),
    ).toEqual({
      tabs: ["a.md"],
      cover: undefined,
      target: "a.md",
      move: "none",
    });
    expect(
      closeTab(covered(["b.md", "x.play", "a.md"], "a.md", "x.play"), "x.play"),
    ).toMatchObject({ target: "b.md", move: "open" });
  });

  test("後ろのページのタブだけを閉じても、手前のファイルは出たまま", () => {
    const state = covered(["a.md", "x.play"], "a.md", "x.play");
    expect(closeTab(state, "a.md")).toEqual({
      tabs: ["x.play"],
      cover: "x.play",
      target: "x.play",
      move: "none",
    });
  });
});

describe("ブランチを戻して、ファイルが消えたとき", () => {
  test("前に出ていたら、左隣ではなく後ろのページを出す。住所は動かさない", () => {
    const state = covered(["b.md", "x.play", "a.md"], "a.md", "x.play");
    expect(dropTabs(state, "x.play")).toEqual({
      tabs: ["b.md", "a.md"],
      cover: undefined,
      target: "a.md",
      move: "none",
    });
  });

  test("後ろのページのタブを閉じてあったら、タブも出し直す", () => {
    expect(
      dropTabs(covered(["x.play"], "a.md", "x.play"), "x.play"),
    ).toMatchObject({ tabs: ["a.md"], target: "a.md", move: "none" });
  });

  test("前に出ていなければ、タブだけを消す。ほかへ移っている途中なら、手前からどけて、そのまま移る", () => {
    expect(dropTabs(still(["a.md", "x.play"], "a.md"), "x.play")).toMatchObject(
      { tabs: ["a.md"], target: "a.md", move: "none" },
    );
    const leaving = {
      ...covered(["x.play", "b.md"], "a.md", "x.play"),
      target: "b.md",
    };
    expect(dropTabs(leaving, "x.play")).toEqual({
      tabs: ["b.md"],
      cover: undefined,
      target: "b.md",
      move: "none",
    });
  });

  test("見つからない画面には、タブを足さず、README.md へも移らない", () => {
    const missing = {
      tabs: [],
      cover: undefined,
      target: "ない.play",
      move: "none",
    };
    expect(dropTabs(still([], "ない.play"), "x.play")).toEqual(missing);
    expect(
      dropTabs(covered(["x.play"], "ない.play", "x.play"), "x.play"),
    ).toEqual(missing);
  });
});

describe("移っている途中に閉じる", () => {
  test("手前のファイルを閉じても、移り先はそのままで、手前には移り終わるまで出しておく", () => {
    const state = {
      ...covered(["a.md", "x.play", "b.md"], "a.md", "x.play"),
      target: "b.md",
    };
    expect(closeTab(state, "x.play")).toEqual({
      tabs: ["a.md", "b.md"],
      cover: "x.play",
      target: "b.md",
      move: "none",
    });
  });
});

describe("タブを閉じる", () => {
  const tabs = ["a.md", "b.md", "c.md"];

  test("前に出ているタブを閉じたら、左隣を開く", () => {
    expect(closeTab(still(tabs, "c.md"), "c.md")).toEqual({
      tabs: ["a.md", "b.md"],
      target: "b.md",
      move: "open",
    });
  });

  test("左隣がなければ、右隣を開く", () => {
    expect(closeTab(still(tabs, "a.md"), "a.md")).toEqual({
      tabs: ["b.md", "c.md"],
      target: "b.md",
      move: "open",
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
      move: "open",
    });
  });

  test("移っている途中に、移り先のタブを閉じると、その左隣を開く", () => {
    expect(closeTab(moving(tabs, "a.md", "b.md"), "b.md")).toEqual({
      tabs: ["a.md", "c.md"],
      target: "a.md",
      move: "stay",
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
    const readme = { tabs: ["README.md"], target: "README.md", move: "open" };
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

test.each([
  ["open", { method: "push", path: "/works/a" }],
  ["stay", { method: "replace", path: "/contact" }],
  ["return", { method: "push", path: "/contact" }],
  ["none", undefined],
] as const)("%s のときの、履歴の動かし方と行き先", (move, route) => {
  expect(rules.routeOf({ move, target: "works/a.md" }, "/contact")).toEqual(
    route,
  );
});

test("× は、README.md だけのときに出さない", () => {
  expect(isClosable(["README.md"], "README.md")).toBe(false);
  expect(isClosable(["TERMS.md"], "TERMS.md")).toBe(true);
  expect(isClosable(["README.md", "TERMS.md"], "README.md")).toBe(true);
});
