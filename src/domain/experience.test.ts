// 仕様: SCR-skills, SCR-extensions
import { describe, expect, test } from "vitest";

import {
  careerStart,
  countMonths,
  formatLength,
  formatYears,
  withUsage,
} from "./experience";
import type { Skill } from "./profile";
import type { Work } from "./work";
import type { Period } from "./year-month";

const NOW = "2026-12";
const ongoing = undefined;

describe("経験年数の例の表", () => {
  test.each<{ periods: Period[]; months: number; years: string }>([
    {
      periods: [
        { start: "2020-01", end: "2020-12" },
        { start: "2020-07", end: "2021-06" },
      ],
      months: 18,
      years: "1年",
    },
    { periods: [{ start: "2025-10", end: ongoing }], months: 15, years: "1年" },
    {
      periods: [{ start: "2026-05", end: "2026-12" }],
      months: 8,
      years: "1年未満",
    },
  ])("$months か月は $years", ({ periods, months, years }) => {
    expect(countMonths(periods, NOW)).toBe(months);
    expect(formatYears(months)).toBe(years);
  });
});

test("12か月で1年とし、端数は切り捨てる", () => {
  expect(formatYears(11)).toBe("1年未満");
  expect(formatYears(12)).toBe("1年");
  expect(formatYears(23)).toBe("1年");
  expect(formatYears(24)).toBe("2年");
});

test("始まりと終わりが同じ月なら、1か月と数える", () => {
  expect(countMonths([{ start: "2026-05", end: "2026-05" }], NOW)).toBe(1);
});

test.each<[Period, string]>([
  [{ start: "2026-08", end: "2026-12" }, "5か月"],
  [{ start: "2025-01", end: "2025-12" }, "1年"],
  [{ start: "2021-02", end: "2023-05" }, "2年4か月"],
  [{ start: "2025-10", end: ongoing }, "1年3か月"],
  [{ start: "2026-12", end: ongoing }, "1か月"],
  [{ start: "2027-01", end: ongoing }, ""],
])("%j の長さは、端数の月まで出して %s", (period, length) => {
  expect(formatLength(period, NOW)).toBe(length);
});

test("働き始めた月は、並びに関わらずいちばん古い月。業務経歴がなければ今月", () => {
  const periods: Period[] = [
    { start: "2020-10", end: "2021-03" },
    { start: "2019-04", end: "2020-09" },
    { start: "2021-04", end: ongoing },
  ];
  expect(careerStart(periods, NOW)).toBe("2019-04");
  expect(careerStart([], NOW)).toBe(NOW);
});

describe("スキルごとの経験", () => {
  const work = (stack: Partial<Work["stack"]>, period: Period): Work => ({
    id: "a",
    title: "題",
    role: "開発",
    summary: "要約",
    period,
    stack: { frontend: [], backend: [], infra: [], tools: [], ...stack },
    client: undefined,
    industry: undefined,
    contract: undefined,
    phases: [],
    teamSize: undefined,
    story: { problem: undefined, action: undefined, result: undefined },
    aside: undefined,
  });
  const skill = (
    name: string,
    category: Skill["category"] = "backend",
  ): Skill => ({ name, category, level: 3, comment: undefined });
  const works = [
    // いちばん遅く終わったものを、頭でも最後でもない所に置く
    work({ backend: ["Go"] }, { start: "2020-03", end: "2020-05" }),
    work({ backend: ["Go"] }, { start: "2020-01", end: "2020-12" }),
    work({ backend: ["Go"] }, { start: "2019-01", end: "2019-03" }),
    work({ infra: ["AWS"] }, { start: "2026-01", end: ongoing }),
    work({ infra: ["AWS"] }, { start: "2021-01", end: "2021-12" }),
  ];
  const usage = (target: Skill) => withUsage([target], works, NOW)[0];

  test("そのスキルを使った業務経歴だけを数え、最後に使った月を出す", () => {
    expect(usage(skill("Go"))).toMatchObject({
      experience: "1年",
      lastUsed: "2020-12",
    });
  });

  test("進行中の業務経歴で使っていれば、最後に使った時期は「現在」になる。分類が違っても、名前が同じなら数える", () => {
    expect(usage(skill("AWS", "tools"))).toMatchObject({
      experience: "2年",
      lastUsed: "現在",
    });
  });

  test("業務で使っていなければ、年数も時期も出さない", () => {
    expect(usage(skill("PHP"))).toMatchObject({
      experience: undefined,
      lastUsed: undefined,
    });
  });
});
