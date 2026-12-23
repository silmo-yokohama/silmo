// 仕様: OVW-quality
// 設計: ARC-guards
import { expect, test } from "vitest";

import { securityHeaders } from "./security-headers";

const policy = (development: boolean) =>
  securityHeaders({ development }).find(
    ({ key }) => key === "Content-Security-Policy",
  )?.value ?? "";

test("品質の目標と設計書に並べたヘッダーが、全部ある", () => {
  const keys = securityHeaders({ development: false }).map(({ key }) => key);

  expect(keys.toSorted()).toEqual([
    "Content-Security-Policy",
    "Cross-Origin-Opener-Policy",
    "Permissions-Policy",
    "Referrer-Policy",
    "Strict-Transport-Security",
    "X-Content-Type-Options",
    "X-Frame-Options",
  ]);
});

test("外のサイトを1つも認めない", () => {
  const sources = policy(false)
    .split("; ")
    .flatMap((directive) => directive.split(" ").slice(1));

  // 引用符で囲むのは、自分のサイトや「なし」を指す決まった語。data: は、ページに直接書いた画像
  expect(
    sources.filter((s) => !/^'[a-z-]+'$/.test(s) && s !== "data:"),
  ).toEqual([]);
});

test("ほかのサイトの枠の中には出させない", () => {
  expect(policy(false)).toContain("frame-ancestors 'none'");
});

test("eval は開発のときだけ認め、公開するときは認めない", () => {
  expect(policy(true)).toContain("'unsafe-eval'");
  expect(policy(false)).not.toContain("'unsafe-eval'");
});
