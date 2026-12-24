// 仕様: SCR-common, SCR-extensions, SCR-settings
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { TabBar } from "./TabBar";

test("タブには、ファイルの種類の印と名前を出す。設定と業務経歴は、アイコンと呼び名にする", () => {
  const markup = renderToStaticMarkup(
    createElement(TabBar, {
      tabs: [
        { file: "docs/TERMS.md", path: "/terms", label: "利用規約" },
        { file: "works/a.md", path: "/works/a", label: "題" },
        { file: "settings.json", path: null },
      ],
      current: "settings.json",
      onOpen: () => {},
      onClose: () => {},
    }),
  );
  const [terms = "", work = "", settings = ""] = markup.split("</li>");
  expect(terms).toContain(">MD<");
  expect(terms).toContain(">TERMS.md</span>");
  expect(terms).toContain('aria-label="docs/TERMS.md を閉じる"');
  expect(work).toContain(">業務経歴: 題</span>");
  expect(work).toContain('aria-label="業務経歴: 題を閉じる"');
  expect(work).not.toContain(">MD<");
  expect(settings).toContain(">設定</span>");
  expect(settings).toContain('aria-label="設定を閉じる"');
  expect(settings).toContain("<svg");
  expect(settings).not.toContain("{ }");
});
