// 仕様: SCR-works, SCR-work, SCR-projects
import { expect, test } from "vitest";

import { listedStack, sortWorks, stackNames, type Work } from "./work";
import type { YearMonth } from "./year-month";

const work = (id: string, start: YearMonth, end?: YearMonth): Work => ({
  id,
  title: id,
  period: { start, end },
  role: "開発",
  summary: "要約",
  stack: { frontend: [], backend: ["Go"], infra: [], tools: [] },
  client: undefined,
  industry: undefined,
  contract: undefined,
  phases: [],
  teamSize: undefined,
  story: { problem: undefined, action: undefined, result: undefined },
  aside: undefined,
});
const ids = (works: Work[]) => works.map(({ id }) => id);

test("業務経歴は、始まりの新しい順に並べる", () => {
  const works = [
    work("old", "2020-01"),
    work("new", "2024-01", "2024-02"),
    work("middle", "2022-12", "2026-01"),
  ];
  expect(ids(sortWorks(works))).toEqual(["new", "middle", "old"]);
});

test("始まりが同じなら、進行中か、終わりの遅いほうを先にする", () => {
  const works = [
    work("early", "2020-01", "2020-02"),
    work("late", "2020-01", "2021-01"),
    work("ongoing", "2020-01"),
  ];
  expect(ids(sortWorks(works))).toEqual(["ongoing", "late", "early"]);
});

const names = ["Next.js", "Go", "AWS", "Docker", "Figma"];

test("使った技術は、フロントエンド、バックエンド、インフラ、ツールの順に並べる", () => {
  const stack = {
    tools: ["Docker", "Figma"],
    infra: ["AWS"],
    backend: ["Go"],
    frontend: ["Next.js"],
  };
  expect(stackNames({ ...work("a", "2020-01"), stack })).toEqual(names);
});

test("2つの分け方に入っている技術は、1回だけ出す", () => {
  const stack = {
    frontend: ["TypeScript"],
    backend: ["TypeScript", "Go"],
    infra: [],
    tools: [],
  };
  expect(stackNames({ ...work("a", "2020-01"), stack })).toEqual([
    "TypeScript",
    "Go",
  ]);
});

test("一覧の先頭の1件は、使った技術を全部出す", () => {
  expect(listedStack(names, 0)).toEqual(names);
});

test("一覧の2件目からは、使った技術を4つまで出す", () => {
  expect(listedStack(names, 1)).toEqual(["Next.js", "Go", "AWS", "Docker"]);
  expect(listedStack(["Go"], 1)).toEqual(["Go"]);
});
