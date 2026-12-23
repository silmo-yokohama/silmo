// 仕様: SCR-common
// 設計: ARC-pages
import { afterEach, expect, test, vi } from "vitest";

import { loadGoogleFont } from "./google-fonts";

const FONT_URL = "https://fonts.gstatic.com/l/font?kit=a";
const css = (url: string) =>
  new Response(`src: url(${url}) format('truetype');`);

/** 呼ばれるたびに、並べた順に返す */
function answer(...responses: (Response | Error)[]) {
  const fetch = vi.fn<(url: string) => Promise<Response>>(async () => {
    const next = responses.shift() ?? new Error("もう返すものがない");
    if (next instanceof Error) throw next;
    return next;
  });
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

const load = (text: string) => loadGoogleFont("Noto Sans JP", 700, text);

afterEach(() => vi.unstubAllGlobals());

test("使う文字だけを頼んで、フォントの中身を返す", async () => {
  const fetch = answer(css(FONT_URL), new Response("font"));

  expect(new TextDecoder().decode(await load("山&川"))).toBe("font");
  const [first, second] = fetch.mock.calls.map(([url]) => url);
  expect(new URL(first ?? "").searchParams.get("text")).toBe("山&川");
  expect(second).toBe(FONT_URL);
});

test("2回失敗しても、3回目で取れれば返す", async () => {
  answer(
    new Error("切れた"),
    css(FONT_URL),
    new Response("", { status: 500 }),
    css(FONT_URL),
    new Response("font"),
  );

  await expect(load("あ")).resolves.toBeInstanceOf(ArrayBuffer);
});

test("3回試しても取れなければ投げる", async () => {
  const fetch = answer();

  await expect(load("あ")).rejects.toThrow("Noto Sans JP を取れません");
  expect(fetch).toHaveBeenCalledTimes(3);
});

test("Google Fonts でない所からは、フォントを取らない", async () => {
  const other = "https://example.com/font";
  const fetch = answer(css(other), css(other), css(other));

  await expect(load("あ")).rejects.toThrow();
  expect(fetch.mock.calls.map(([url]) => url)).not.toContain(other);
});
