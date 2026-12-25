// 仕様: SCR-common
// 設計: ARC-pages
import { expect, test } from "vitest";

import { CAREER_IDS } from "./career-ids";
import { redirects } from "./redirects";

test("前の住所は、画面の仕様の「転送する住所」の表のとおりに送る", () => {
  const pairs = redirects({}).map(({ source, destination }) => [
    source,
    destination,
  ]);

  expect(pairs).toEqual([
    ["/about", "/"],
    ["/career", "/works"],
    ["/career/:id", "/works"],
    ["/sandbox", "/projects"],
    ["/sandbox/:id", "/projects/:id"],
    ["/blog", "/"],
    ["/blog/:slug", "/"],
  ]);
});

test("どの転送も、恒久的な転送にする", () => {
  expect(redirects({ before: "now" }).every((r) => r.permanent)).toBe(true);
});

test("対応表にある業務経歴は、一覧へ送る決まりより先に当たり、今の ID のページへ送る", () => {
  const list = redirects({ before: "now" });
  const mapped = list.findIndex((r) => r.source === "/career/before");
  const rest = list.findIndex((r) => r.source === "/career/:id");

  expect(list[mapped]?.destination).toBe("/works/now");
  expect(mapped).toBeLessThan(rest);
});

test("何も渡さなければ、本物の対応表の業務経歴を全部送る", () => {
  const sent = new Map(redirects().map((r) => [r.source, r.destination]));
  for (const [before, now] of Object.entries(CAREER_IDS))
    expect(sent.get(`/career/${before}`)).toBe(`/works/${now}`);
});
