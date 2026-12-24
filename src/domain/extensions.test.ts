// 仕様: SCR-extensions
import { describe, expect, test } from "vitest";

import { filterExtensions, firstOf, toExtensions } from "./extensions";
import type { Project } from "./project";
import type { Work } from "./work";

const work: Work = {
  id: "shop",
  title: "店の刷新",
  role: "開発",
  summary: "要約",
  period: { start: "2021-02", end: "2023-05" },
  stack: { frontend: ["React"], backend: ["Go"], infra: [], tools: [] },
  client: "見本株式会社",
  industry: "小売",
  contract: undefined,
  phases: [],
  teamSize: undefined,
  story: { problem: undefined, action: undefined, result: undefined },
  aside: undefined,
};
const project: Project = {
  id: "app",
  name: "見本のアプリ",
  status: "active",
  period: { start: "2025-10", end: undefined },
  summary: "要約",
  stack: ["Next.js"],
  purpose: "目的",
  links: { repo: undefined, site: undefined },
  why: undefined,
};
const toList = (works: Work[], projects: Project[]) =>
  toExtensions(works, projects, { handle: "handle", now: "2026-12" });
const firstWork = (changes: Partial<Work>) =>
  toList([{ ...work, ...changes }], [])[0];
const firstProject = (changes: Partial<Project>) =>
  toList([], [{ ...project, ...changes }])[0];

test("業務経歴、個人開発の順に、渡した並びのまま一覧にする", () => {
  const list = toList([work, { ...work, id: "Old" }], [project]);
  expect(list).toMatchObject([
    { group: "works", file: "works/shop.md", path: "/works/shop" },
    { group: "works", file: "works/Old.md", path: "/works/Old" },
    { group: "projects", file: "projects/app.md", path: "/projects/app" },
  ]);
});

describe("1件に出すもの", () => {
  test("終わった業務経歴は、長さと、始まりと終わりの年を出す", () => {
    expect(firstWork({})).toMatchObject({
      length: "2年4か月",
      years: "2021 → 2023",
    });
  });

  test("始まりと終わりが同じ年なら、年は1つだけにする", () => {
    const period = { start: "2021-02", end: "2021-05" } as const;
    expect(firstWork({ period })?.years).toBe("2021");
  });

  test("続いているものは、今月までの長さと「現在」を出す", () => {
    const { period } = project;
    const expected = { length: "1年3か月", years: "2025 → 現在" };
    expect(firstWork({ period })).toMatchObject(expected);
    expect(firstProject({})).toMatchObject(expected);
  });

  test("動いていない個人開発は、長さの代わりに状態を出し、「現在」とは出さない", () => {
    expect(firstProject({ status: "paused" })).toMatchObject({
      length: "休んでいる",
      years: "2025",
    });
    expect(
      firstProject({
        status: "archived",
        period: { start: "2020-01", end: "2022-03" },
      }),
    ).toMatchObject({ length: "終わった", years: "2020 → 2022" });
  });

  test("時計の印は、業務経歴の長さにだけ付ける。まだ始まっていなければ付けない", () => {
    expect(firstWork({})?.clock).toBe(true);
    expect(
      firstWork({ period: { start: "2027-01", end: undefined } }),
    ).toMatchObject({ length: "", clock: false });
    expect(firstProject({})?.clock).toBe(false);
  });

  test("業務経歴の出し手は社名、なければ業種。個人開発の出し手は持ち主", () => {
    expect(firstWork({})?.publisher).toBe("見本株式会社");
    expect(firstWork({ client: undefined })?.publisher).toBe("小売");
    expect(
      firstWork({ client: undefined, industry: undefined })?.publisher,
    ).toBeUndefined();
    expect(firstProject({})?.publisher).toBe("handle");
  });
});

describe("一覧の住所で、本文に出す1件", () => {
  const list = toList([work, { ...work, id: "old" }], [project]);

  test("そのまとまりの、並びの先頭にする", () => {
    expect(firstOf(list, "works/README.md")?.id).toBe("shop");
    expect(firstOf(list, "projects/README.md")?.id).toBe("app");
  });

  test("1件もないときと、一覧の住所でないときは、選ばない", () => {
    expect(firstOf([], "works/README.md")).toBeUndefined();
    expect(firstOf(list, "works/old.md")).toBeUndefined();
    expect(firstOf(list, "README.md")).toBeUndefined();
  });
});

describe("絞り込み", () => {
  const list = toList([work], [project]);
  const found = (query: string) =>
    filterExtensions(list, query).map(({ title }) => title);

  test.each([
    ["", ["店の刷新", "見本のアプリ"]],
    ["刷新", ["店の刷新"]],
    ["見本", ["店の刷新", "見本のアプリ"]],
    ["小売", ["店の刷新"]],
    ["ｒｅａｃｔ go", ["店の刷新"]],
    ["next", ["見本のアプリ"]],
    ["react next", []],
    ["要約", []],
  ])("%j で残るのは %j", (query, titles) => {
    expect(found(query)).toEqual(titles);
  });
});
