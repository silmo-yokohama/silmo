// 仕様: SCR-skills, SCR-learning
import { expect, test } from "vitest";

import {
  groupSkills,
  hasLearning,
  type LearningItem,
  sortLearning,
} from "./profile";

test("スキルは、フロントエンド、バックエンド、AI、ツールの順にまとめ、分類の中はデータの順のままにする", () => {
  const skills = [
    { name: "c", category: "tools" },
    { name: "b", category: "ai" },
    { name: "z", category: "frontend" },
    { name: "a", category: "frontend" },
  ] as const;
  expect(
    groupSkills(skills).map((group) => [
      group.category,
      group.skills.map(({ name }) => name),
    ]),
  ).toEqual([
    ["frontend", ["z", "a"]],
    ["ai", ["b"]],
    ["tools", ["c"]],
  ]);
});

test("学習の記録は、1件でもあれば出し、1件もなければ出さない", () => {
  const item: LearningItem = {
    date: "2026-02-01",
    topic: "本",
    kind: "本",
    note: undefined,
    link: undefined,
  };
  expect(hasLearning({ learning: [item] })).toBe(true);
  expect(hasLearning({ learning: [] })).toBe(false);
});

test("学習の記録は日付の新しい順で、同じ日付ならデータの順のままにする", () => {
  const item = (topic: string, date: string): LearningItem => ({
    topic,
    date,
    kind: "本",
    note: undefined,
    link: undefined,
  });
  const items = [
    item("old", "2025-12-31"),
    item("first", "2026-02-01"),
    item("second", "2026-02-01"),
  ];
  expect(sortLearning(items).map(({ topic }) => topic)).toEqual([
    "first",
    "second",
    "old",
  ]);
});
