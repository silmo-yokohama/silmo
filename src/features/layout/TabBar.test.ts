// 仕様: SCR-common, SCR-settings
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { TabBar } from "./TabBar";

test("設定のタブには、歯車の印と「設定」を出す", () => {
  const markup = renderToStaticMarkup(
    createElement(TabBar, {
      tabs: [
        { file: "TERMS.md", path: "/terms", label: "利用規約" },
        { file: "settings.json", path: null },
      ],
      current: "settings.json",
      onOpen: () => {},
      onClose: () => {},
    }),
  );
  const [terms = "", settings = ""] = markup.split("</li>");
  expect(terms).toContain(">MD<");
  expect(terms).toContain('aria-label="TERMS.md を閉じる"');
  expect(settings).toContain(">設定</button>");
  expect(settings).toContain('aria-label="設定を閉じる"');
  expect(settings).toContain("<svg");
  expect(settings).not.toContain("{ }");
});
