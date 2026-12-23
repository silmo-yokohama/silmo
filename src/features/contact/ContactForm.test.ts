// 仕様: SCR-contact, SCR-legal
// 設計: ARC-guards
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { CONTACT_FIELDS, TRAP_FIELD } from "@/domain/contact";

import { ContactForm } from "./ContactForm";

const markup = renderToStaticMarkup(
  createElement(ContactForm, { onSend: () => {} }),
);

test("欄には、隠し項目も含めて全部、打った文字を Clarity に送らない印がある", () => {
  const fields = markup.match(/<(input|select|textarea)[^>]*>/g) ?? [];
  expect(fields.map((tag) => / name="([^"]*)"/.exec(tag)?.[1])).toEqual([
    ...CONTACT_FIELDS,
    TRAP_FIELD,
  ]);
  for (const tag of fields) expect(tag).toContain('data-private="secret"');
});

test("フォームの全体を、Clarity の記録で伏せる", () => {
  expect(markup).toMatch(/^<div data-clarity-mask="true"/);
});
