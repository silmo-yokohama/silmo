// 仕様: SCR-agents, SCR-learning
import { expect, test } from "vitest";

import { agentsSource } from "./agents";
import { findByPath, listFiles, toHref } from "./files";

test.each([
  [
    "学習の記録があるとき",
    true,
    [
      "1. 自己紹介",
      "2. 業務経歴の一覧",
      "3. スキル",
      "4. 個人開発の一覧",
      "5. 学習の記録",
      "6. お問い合わせ",
    ],
  ],
  [
    "学習の記録が1件もないとき",
    false,
    [
      "1. 自己紹介",
      "2. 業務経歴の一覧",
      "3. スキル",
      "4. 個人開発の一覧",
      "5. お問い合わせ",
    ],
  ],
])(
  "読む順番の1つずつが、サイトにあるページへのリンクになっている（%s）",
  (_, hasLearning, expected) => {
    const files = listFiles([], [], hasLearning);
    const items = agentsSource(hasLearning).match(/^\d+\. .+$/gm) ?? [];
    const opened = items.map((item) => {
      const [, number, link = ""] =
        /^(\d+)\. \[[^\]]+\]\(([^)]+)\): .+$/.exec(item) ?? [];
      return `${number}. ${findByPath(files, toHref(link) ?? "")?.label}`;
    });
    expect(opened).toEqual(expected);
  },
);

test("目的、読む順番、守ること、完了条件の順に書く", () => {
  expect(agentsSource(true).match(/(?<=^## ).+$/gm)).toEqual([
    "目的",
    "読む順番",
    "守ること",
    "完了条件",
  ]);
});
