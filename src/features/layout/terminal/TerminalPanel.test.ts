// 仕様: SCR-common, SCR-legal
// 設計: ARC-guards, ARC-pages
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { DATA } from "@/domain/terminal/fixture";

import { TerminalPanel } from "./TerminalPanel";

const render = (open: boolean | undefined) =>
  renderToStaticMarkup(
    createElement(TerminalPanel, {
      id: "terminal",
      panel: { current: null },
      body: { current: null },
      open,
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

/** 一番外の箱のタグ */
const outer = (open: boolean | undefined) =>
  /^<section[^>]*>/.exec(render(open))?.[0];

test("打った文字が欄の外に出るので、一番外の箱から Clarity の記録で伏せる", () => {
  const markup = render(true);
  expect(markup).toMatch(/^<section[^>]* data-clarity-mask="true"/);
  // 打った文字が出る、行と候補の箱。印の中にある
  expect(markup).toContain('class="terminal-scroll"');
});

test("サーバーが返す HTML では、スマホの幅でだけ隠す", () => {
  expect(outer(undefined)).toContain("max-md:hidden");
  expect(outer(undefined)).not.toContain('hidden=""');
});

test("出すか隠すかが決まったら、幅に関わらずそのとおりにする", () => {
  // 隠す属性と、hidden と md:hidden のような class。overflow-hidden は、隠すのとは関係がない
  expect(outer(true)).not.toMatch(/[\s":!]hidden[\s"=!]/);
  expect(outer(false)).toContain('hidden=""');
});
