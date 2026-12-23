// 仕様: SCR-common, SCR-legal
// 設計: ARC-guards
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { CONSOLE_NOTE, HTML_COMMENT } from "@/domain/about-files";

import RootLayout from "./layout";

vi.mock("next/font/google", () => ({ JetBrains_Mono: () => ({}) }));
vi.mock("@/features/layout/EditorFrame", () => ({ EditorFrame: () => null }));
vi.mock("@/features/layout/Analytics", () => ({
  Analytics: ({ clarityId }: { clarityId: string | undefined }) =>
    createElement("i", { id: "analytics", title: clarityId ?? "なし" }),
}));

beforeEach(() => {
  vi.stubEnv("USE_SAMPLE_CONTENT", "1");
  vi.stubEnv("NEXT_PUBLIC_CLARITY_PROJECT_ID", undefined);
});
afterEach(() => vi.unstubAllEnvs());

const draw = async () =>
  renderToStaticMarkup(await RootLayout({ children: null }));

test("本番でだけ、解析を動かす", async () => {
  for (const env of ["preview", "development", undefined]) {
    vi.stubEnv("VERCEL_ENV", env);
    expect(await draw(), env).not.toContain("analytics");
  }
  vi.stubEnv("VERCEL_ENV", "production");
  expect(await draw()).toContain('<i id="analytics" title="なし">');
});

test("Clarity のプロジェクトの ID を、環境変数から渡す", async () => {
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_CLARITY_PROJECT_ID", "abc");
  expect(await draw()).toContain('<i id="analytics" title="abc">');
});

test("ソースを見に来た人へのコメントと、コンソールのひとことを、ページの頭に入れる", async () => {
  const [head] = (await draw()).split("</head>");
  expect(head).toContain(HTML_COMMENT);
  expect(head).toContain(`console.log(${JSON.stringify(CONSOLE_NOTE)})`);
});
