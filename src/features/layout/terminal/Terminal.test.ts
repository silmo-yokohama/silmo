// 仕様: SCR-terminal, SCR-legal
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { DATA } from "@/domain/terminal/fixture";

import { Terminal } from "./Terminal";

const markup = renderToStaticMarkup(
  createElement(Terminal, {
    ref: null,
    data: DATA,
    target: "README.md",
    loading: false,
    offline: false,
    onOpen: () => {},
    onSwitchBranch: () => {},
  }),
);

test("文字を打つ欄には、打った文字を Clarity に送らない印がある", () => {
  const fields = markup.match(/<(input|select|textarea)[^>]*>/g);
  expect(fields).toHaveLength(1);
  expect(fields?.[0]).toContain('data-private="secret"');
});

test.each(["terminal-scroll", "terminal-chips"])(
  "打った文字が欄の外に出る %s は、Clarity の記録で伏せる",
  (name) => {
    const tag = markup.match(new RegExp(`<div[^>]*class="${name}"[^>]*>`))?.[0];
    expect(tag).toContain('data-clarity-mask="true"');
  },
);
