// 仕様: SCR-works, SCR-work
// 設計: DAT-careers
import { expect, test, vi } from "vitest";

import { CAREER_IDS } from "@/domain/career-ids";

import type { Content } from "./fields";
import { readList } from "./microcms";
import { getWork, getWorks } from "./works";

vi.mock(import("./microcms"), async (original) => ({
  ...(await original()),
  readList: vi.fn<typeof readList>(),
}));

const CAREER: Content = {
  id: "ec-renewal",
  start: "2024-03-31T15:00:00.000Z",
  end: "2025-03-01T00:00:00.000Z",
  title: "大規模ECサイトのフロント刷新",
  client: "見本商事",
  industry: ["EC"],
  contract: ["常駐"],
  role: "フロントエンドリード",
  phases: ["実装", "テスト"],
  team_size: "6〜10名",
  stack: { fieldId: "stack", frontend: ["Next.js"], infra: [] },
  summary: "表示を速くした",
  story: { fieldId: "story", problem: "遅い", action: "見直した" },
  aside: "ひとこと",
};
const without = (...names: string[]): Content =>
  Object.fromEntries(
    Object.entries(CAREER).filter(([name]) => !names.includes(name)),
  );
const read = async (...contents: Content[]) => {
  vi.mocked(readList).mockResolvedValue(contents);
  return getWorks();
};

test("microCMS の項目を、画面が使う形にする", async () => {
  expect(await read(CAREER)).toEqual([
    {
      id: "ec-renewal",
      title: "大規模ECサイトのフロント刷新",
      period: { start: "2024-04", end: "2025-03" },
      role: "フロントエンドリード",
      summary: "表示を速くした",
      stack: { frontend: ["Next.js"], backend: [], infra: [], tools: [] },
      client: "見本商事",
      industry: "EC",
      contract: "常駐",
      phases: ["実装", "テスト"],
      teamSize: "6〜10名",
      story: { problem: "遅い", action: "見直した", result: undefined },
      aside: "ひとこと",
    },
  ]);
});

test("任意の項目がなくても読める。終わりがなければ進行中になる", async () => {
  const [work] = await read(
    without(
      "end",
      "client",
      "industry",
      "contract",
      "phases",
      "team_size",
      "story",
      "aside",
    ),
  );
  expect(work).toMatchObject({
    period: { start: "2024-04", end: undefined },
    client: undefined,
    phases: [],
    story: { problem: undefined },
  });
});

test.each(["title", "start", "role", "summary", "stack"])(
  "必ず入る %s がなければ、失敗を伝える",
  async (name) => {
    await expect(read(without(name))).rejects.toThrow(
      `careers/ec-renewal の ${name}`,
    );
  },
);

test("始まりの新しい順に並べ替える", async () => {
  const works = await read(
    { ...CAREER, id: "old", start: "2020-01-01T00:00:00.000Z" },
    CAREER,
  );
  expect(works.map(({ id }) => id)).toEqual(["ec-renewal", "old"]);
});

test("ID で1件だけ読む。ない ID なら、見つからない", async () => {
  vi.mocked(readList).mockResolvedValue([CAREER]);
  expect((await getWork("ec-renewal"))?.id).toBe("ec-renewal");
  expect(await getWork("nothing")).toBeUndefined();
});

test("前のサイトからある業務経歴は、10件とも今の ID で読める", async () => {
  const works = await read(
    ...Object.keys(CAREER_IDS).map((id) => ({ ...CAREER, id })),
  );
  expect(works.map(({ id }) => id).toSorted()).toEqual(
    Object.values(CAREER_IDS).toSorted(),
  );
  for (const [before, now] of Object.entries(CAREER_IDS)) {
    expect((await getWork(now))?.id).toBe(now);
    expect(await getWork(before)).toBeUndefined();
  }
});

test("失敗の知らせには、microCMS で探せるように、コンテンツ ID を出す", async () => {
  await expect(read({ ...without("title"), id: "binng39l7" })).rejects.toThrow(
    "careers/binng39l7 の title",
  );
});

test("読み替えた ID が、ほかの業務経歴の ID と重なったら、両方のコンテンツ ID を出して失敗を伝える", async () => {
  await expect(
    read({ ...CAREER, id: "eoy_vpu1l70" }, CAREER, {
      ...CAREER,
      id: "excel-tool",
    }),
  ).rejects.toThrow(
    "careers/eoy_vpu1l70 と careers/excel-tool が、どちらも excel-tool になる",
  );
});
