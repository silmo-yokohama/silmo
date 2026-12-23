// 仕様: SCR-legal
// 設計: ARC-guards
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { DATA } from "@/domain/terminal/fixture";

import { TerminalPanel } from "./TerminalPanel";

test("打った文字が欄の外に出るので、一番外の箱から Clarity の記録で伏せる", () => {
  const markup = renderToStaticMarkup(
    createElement(TerminalPanel, {
      id: "terminal",
      panel: { current: null },
      body: { current: null },
      open: true,
      onHide: () => {},
      terminal: {
        ref: null,
        data: DATA,
        target: "README.md",
        loading: false,
        offline: false,
        onOpen: () => {},
        onSwitchBranch: () => {},
      },
    }),
  );
  expect(markup).toMatch(/^<section[^>]* data-clarity-mask="true"/);
  // 打った文字が出る、行と候補の箱。印の中にある
  expect(markup).toContain('class="terminal-scroll"');
  expect(markup).toContain('class="terminal-chips"');
});
