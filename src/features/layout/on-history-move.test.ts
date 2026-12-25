// 仕様: SCR-common, SCR-play
// 設計: ARC-pages
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { onHistoryMove } from "./on-history-move";

const move = () => window.dispatchEvent(new Event("popstate"));

beforeEach(() => vi.stubGlobal("window", new EventTarget()));
afterEach(() => vi.unstubAllGlobals());

test("住所が変わらない履歴の動きでも知らせ、やめたあとは知らせない", () => {
  const listener = vi.fn();
  const stop = onHistoryMove(listener);
  move();
  move();
  expect(listener).toHaveBeenCalledTimes(2);

  stop();
  move();
  expect(listener).toHaveBeenCalledTimes(2);
});
