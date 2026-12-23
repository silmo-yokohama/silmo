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

test("認める外のサイトは、Microsoft Clarity の分だけにする", () => {
  // 引用符で囲むのは、自分のサイトや「なし」を指す決まった語。data: は、ページに直接書いた画像
  const outside = Object.fromEntries(
    policy(false)
      .split("; ")
      .map((directive) => directive.split(" "))
      .map(([name, ...sources]) => [
        name,
        sources.filter((s) => !/^'[a-z-]+'$/.test(s) && s !== "data:"),
      ])
      .filter(([, sources]) => sources?.length),
  );

  expect(outside).toEqual({
    "script-src": ["https://*.clarity.ms"],
    "img-src": ["https://*.clarity.ms", "https://c.bing.com"],
    "connect-src": ["https://*.clarity.ms", "https://c.bing.com"],
  });
});

test("書いていない種類のものは、自分のサイトからだけ読み込める", () => {
  expect(policy(false)).toMatch(/^default-src 'self';/);
});

test.each(["frame-src", "frame-ancestors", "object-src"])(
  "枠とプラグインは使わないので、%s は何も認めない",
  (directive) => {
    expect(policy(false).split("; ")).toContain(`${directive} 'none'`);
  },
);

test("ページの基準の住所とフォームの送り先は、自分のサイトだけにする", () => {
  expect(policy(false).split("; ")).toEqual(
    expect.arrayContaining(["base-uri 'self'", "form-action 'self'"]),
  );
});

test("ファイルの種類を推測させず、ほかのサイトの枠の中に出させず、別のウィンドウから触らせない", () => {
  expect(securityHeaders({ development: false })).toEqual(
    expect.arrayContaining([
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    ]),
  );
});

test("HTTPS だけで開かせる期間は、1年以上にする", () => {
  const hsts = securityHeaders({ development: false }).find(
    ({ key }) => key === "Strict-Transport-Security",
  )?.value;
  const seconds = Number(/max-age=(\d+)/.exec(hsts ?? "")?.[1]);

  expect(seconds).toBeGreaterThanOrEqual(365 * 24 * 60 * 60);
});

test("eval は開発のときだけ認め、公開するときは認めない", () => {
  expect(policy(true)).toContain("'unsafe-eval'");
  expect(policy(false)).not.toContain("'unsafe-eval'");
});
