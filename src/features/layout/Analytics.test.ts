// 仕様: SCR-legal
// 設計: ARC-guards
import Clarity from "@microsoft/clarity";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";

import { Analytics } from "./Analytics";

vi.mock("@microsoft/clarity", () => ({ default: { init: vi.fn() } }));
vi.mock("@vercel/analytics/next", () => ({ Analytics: () => "Vercel の解析" }));
// サーバーで描くと effect は動かないので、すぐに動かす
vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  useEffect: (effect: () => void) => effect(),
}));

const draw = (clarityId: string | undefined) =>
  renderToStaticMarkup(createElement(Analytics, { clarityId }));

afterEach(() => vi.clearAllMocks());

test("Vercel の解析と、渡された ID の Clarity を動かす", () => {
  expect(draw("abc")).toBe("Vercel の解析");
  expect(vi.mocked(Clarity.init).mock.calls).toEqual([["abc"]]);
});

test("ID がなければ、Clarity だけを動かさない", () => {
  for (const id of [undefined, ""]) expect(draw(id)).toBe("Vercel の解析");
  expect(Clarity.init).not.toHaveBeenCalled();
});
