// 仕様: SCR-terminal, SCR-legal
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { DATA } from "@/domain/terminal/fixture";

import { Terminal } from "./Terminal";

const markup = renderToStaticMarkup(
  createElement(Terminal, {
    ref: null,
    shown: true,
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
