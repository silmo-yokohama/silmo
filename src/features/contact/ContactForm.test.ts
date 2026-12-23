// 仕様: SCR-contact, SCR-legal
// 設計: ARC-guards
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";

import { CONTACT_FIELDS, TRAP_FIELD } from "@/domain/contact";

import * as store from "./contact-store";
import { ContactForm } from "./ContactForm";

const draw = () =>
  renderToStaticMarkup(createElement(ContactForm, { onSend: () => {} }));

afterEach(() => vi.restoreAllMocks());

test("欄には、隠し項目も含めて全部、打った文字を Clarity に送らない印がある", () => {
  const fields = draw().match(/<(input|select|textarea)[^>]*>/g) ?? [];
  expect(fields.map((tag) => / name="([^"]*)"/.exec(tag)?.[1])).toEqual([
    ...CONTACT_FIELDS,
    TRAP_FIELD,
  ]);
  for (const tag of fields) expect(tag).toContain('data-private="secret"');
});

test("フォームの全体を、書いている間も送ったあとも、Clarity の記録で伏せる", () => {
  const masked = /^<div data-clarity-mask="true"/;
  expect(draw()).toMatch(masked);

  const initial = store.getServerContactState();
  vi.spyOn(store, "getServerContactState").mockReturnValue({
    ...initial,
    phase: "sent",
  });
  expect(draw()).toContain("送信しました");
  expect(draw()).toMatch(masked);
});
