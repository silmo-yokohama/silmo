// 仕様: SCR-extensions, SCR-projects, SCR-legal
// 設計: ARC-guards
import { type ComponentProps, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import type { Extension } from "@/domain/extensions";

import { ExtensionList } from "./ExtensionList";

const extension: Extension = {
  group: "works",
  file: "works/a.md",
  path: "/works/a",
  icon: { src: "/a.png", x: 0, y: 0, size: 72 },
  title: "題",
  summary: "要約",
  publisher: "見本株式会社",
  length: "1年",
  years: "2025",
  words: [],
};
const draw = (props: Partial<ComponentProps<typeof ExtensionList>> = {}) =>
  renderToStaticMarkup(
    createElement(ExtensionList, { extensions: [extension], ...props }),
  );
/** 1つのまとまりの中 */
const groupOf = (markup: string, group: string) =>
  markup.split("<section ").find((part) => part.includes(`"${group}"`)) ?? "";

test("絞り込みの欄には、打った文字を Clarity に送らない印がある", () => {
  const fields = draw().match(/<(textarea|input)[^>]*>/g);
  expect(fields).toHaveLength(1);
  expect(fields?.[0]).toContain('data-private="secret"');
});

test("閉じておくまとまりも、リンクは残して隠すだけにする", () => {
  const works = groupOf(draw({ folded: ["works"] }), "works");
  expect(works).toContain('aria-expanded="false"');
  expect(works).toContain('<ul hidden="">');
  expect(works).toContain('href="/works/a"');
  expect(groupOf(draw(), "works")).toContain('aria-expanded="true"');
});

test("登録がないまとまりだけに、まだ登録がないと出す", () => {
  const markup = draw();
  expect(groupOf(markup, "works")).not.toContain("まだ登録がありません。");
  expect(groupOf(markup, "projects")).toContain("まだ登録がありません。");
});

test("一覧の住所で本文に出ているだけの1件を、今のページとは読み上げない", () => {
  const { file } = extension;
  const shown = draw({ current: "works/README.md", shown: file });
  expect(shown).toContain('data-shown="true"');
  expect(shown).not.toContain("aria-current");
  expect(draw({ current: file, shown: file })).toContain('aria-current="page"');
});

test("まだ始まっていない業務経歴には、長さの時計だけを残さない", () => {
  const icons = (length: string) =>
    draw({ extensions: [{ ...extension, length }] }).split("<svg").length;
  expect(icons("")).toBe(icons("1年") - 1);
});
