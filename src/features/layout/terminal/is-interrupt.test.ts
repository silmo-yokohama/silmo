// 仕様: SCR-play
import { expect, test } from "vitest";

import { isInterrupt, isTerminalHidden } from "./is-interrupt";

const press = { ctrlKey: true, shiftKey: false, key: "c" };

test("Ctrl+C を受ける。大文字に固定していても効く", () => {
  expect(isInterrupt(press)).toBe(true);
  expect(isInterrupt({ ...press, key: "C" })).toBe(true);
});

test("写すキーと、ほかのキーは受けない", () => {
  expect(isInterrupt({ ...press, shiftKey: true, key: "C" })).toBe(false);
  expect(isInterrupt({ ...press, ctrlKey: false })).toBe(false);
  expect(isInterrupt({ ...press, key: "v" })).toBe(false);
});

/** 決めた部品だけが見つかる、見かけだけのページ */
const finding = (found: string | null) => ({
  closest: (selector: string) => (selector === found ? ({} as Element) : null),
  querySelector: (selector: string) =>
    selector === found ? ({} as Element) : null,
});
const nothing = finding(null);

test("ターミナルを隠している間と、一覧を手前に開いている間は、見えていないとみなす", () => {
  expect(isTerminalHidden(finding("[hidden]"), nothing)).toBe(true);
  expect(isTerminalHidden(nothing, finding("dialog[open]"))).toBe(true);
});

test("どちらでもなければ、見えているとみなす。打つ欄がまだなくても同じ", () => {
  expect(isTerminalHidden(nothing, nothing)).toBe(false);
  expect(isTerminalHidden(null, nothing)).toBe(false);
});
