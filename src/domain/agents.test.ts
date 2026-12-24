// 仕様: SCR-agents
import { expect, test } from "vitest";

import { AGENTS_SOURCE } from "./agents";
import { findByPath, listFiles, toHref } from "./files";

test("読む順番の1つずつが、そのページへのリンクになっている", () => {
  const files = listFiles([], []);
  const items = AGENTS_SOURCE.match(/^\d+\. .+$/gm) ?? [];
  const opened = items.map((item) => {
    const [, link = ""] = /^\d+\. \[[^\]]+\]\(([^)]+)\): .+$/.exec(item) ?? [];
    return findByPath(files, toHref(link))?.label;
  });
  expect(opened).toEqual([
    "自己紹介",
    "業務経歴の一覧",
    "スキル",
    "個人開発の一覧",
    "学習の記録",
    "お問い合わせ",
  ]);
});

test("目的、読む順番、守ること、完了条件の順に書く", () => {
  expect(AGENTS_SOURCE.match(/(?<=^## ).+$/gm)).toEqual([
    "目的",
    "読む順番",
    "守ること",
    "完了条件",
  ]);
});
