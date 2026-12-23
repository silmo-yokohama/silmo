// 仕様: SCR-common
import { expect, test } from "vitest";

import { limitTerminalHeight, terminalHeightRange } from "./terminal-height";

const room = { least: 109, editor: 740, shared: 680, rootFont: 16 };

test("一番低い高さは、打つ行と候補の1段が見える高さ。一番高くしても、本文を128px 残す", () => {
  const range = terminalHeightRange(room);
  expect(range).toEqual({ min: 109, max: 680 - 128 });
  expect(limitTerminalHeight(20, range)).toBe(109);
  expect(limitTerminalHeight(300.4, range)).toBe(300);
  expect(limitTerminalHeight(2000, range)).toBe(552);
});

test("ブラウザの標準の文字を大きくしている人には、本文をその倍率だけ高く残す", () => {
  expect(terminalHeightRange({ ...room, rootFont: 32 }).max).toBe(680 - 256);
});

test("エディタの高さの半分が128px より低ければ、本文はその半分を残す", () => {
  const low = { ...room, editor: 200, shared: 164 };
  expect(terminalHeightRange(low)).toEqual({ min: 64, max: 64 });
});
