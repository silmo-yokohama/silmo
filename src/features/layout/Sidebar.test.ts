// 仕様: SCR-common, SCR-settings
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { FILES } from "@/domain/files";

import { Sidebar } from "./Sidebar";

/** スマホのメニューの一番下（PC のアイコン列）の HTML */
const bar = (current: string) =>
  renderToStaticMarkup(
    createElement(Sidebar, {
      files: [],
      extensions: [],
      current,
      links: {
        repository: "https://example.com/repository",
        social: "https://example.com/social",
      },
      branches: null,
      onOpen: () => {},
    }),
  ).split("</nav>")[0];

test("アイコンだけの入口にも、読み上げの名前がある", () => {
  for (const label of ["X（SNS）", "設定"]) {
    expect(bar(FILES.readme)).toContain(
      `<span class="sr-only">${label}</span>`,
    );
  }
  for (const label of ["エクスプローラー", "拡張機能", "ブランチ"]) {
    expect(bar(FILES.readme)).toContain(`aria-label="${label}"`);
  }
});

test("設定を開いている間だけ、設定の入口に、開いている印を付ける", () => {
  const [settings] =
    bar(FILES.settings)?.match(/<button[^>]* title="設定"[^>]*>/) ?? [];
  expect(settings).toContain('aria-current="page"');
  expect(bar(FILES.readme)).not.toContain("aria-current");
});
