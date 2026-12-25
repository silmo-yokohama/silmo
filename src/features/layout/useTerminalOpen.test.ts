// 仕様: SCR-common
import { beforeEach, expect, test, vi } from "vitest";

import { WIDE_QUERY } from "@/components/ui/wide-screen";

/** 今の幅が PC の幅か */
let wide = false;

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("window", {
    matchMedia: (query: string) => ({
      matches: query === WIDE_QUERY && wide,
    }),
  });
  return () => vi.unstubAllGlobals();
});

test.each([
  { name: "スマホの幅では、隠して始める", start: false },
  { name: "PC の幅では、出して始める", start: true },
])("$name。あとで幅が変わっても、始めたときのまま", async ({ start }) => {
  const { startsOpen } = await import("./useTerminalOpen");
  wide = start;
  expect(startsOpen()).toBe(start);
  wide = !start;
  expect(startsOpen()).toBe(start);
});
