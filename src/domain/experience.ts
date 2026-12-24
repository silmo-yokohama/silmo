// 仕様: SCR-skills, SCR-readme, SCR-extensions
import { groupSkills, type Skill, type SkillGroup } from "./profile";
import type { Work } from "./work";
import { type Period, toMonthIndex, type YearMonth } from "./year-month";

/**
 * 期間の月数。重なった月は1回だけ数え、始まりと終わりの月も入れる。進行中は今月まで
 * @param now 今月
 */
export function countMonths(
  periods: readonly Period[],
  now: YearMonth,
): number {
  const months = new Set<number>();
  for (const { start, end } of periods) {
    const last = toMonthIndex(end ?? now);
    for (let month = toMonthIndex(start); month <= last; month += 1) {
      months.add(month);
    }
  }
  return months.size;
}

/**
 * 働き始めた月。業務経歴のいちばん古い月で、1件もなければ今月
 * @param now 今月
 */
export const careerStart = (
  periods: readonly Period[],
  now: YearMonth,
): YearMonth =>
  // 年月は桁がそろっているので、文字の順で比べられる
  periods.reduce((first, { start }) => (start < first ? start : first), now);

/** 月数を年数にする。多めに見せないよう、端数は切り捨てる */
export const toYears = (months: number) => Math.floor(months / 12);

/** 月数を、画面に出す年数の言葉にする */
export function formatYears(months: number): string {
  return months < 12 ? "1年未満" : `${toYears(months)}年`;
}

/**
 * 期間の長さ。`2年4か月` の形。端数の月も出す。まだ始まっていなければ空の文字
 * @param now 今月
 */
export function formatLength(period: Period, now: YearMonth): string {
  const months = countMonths([period], now);
  const years = toYears(months);
  const rest = months % 12;
  return `${years > 0 ? `${years}年` : ""}${rest > 0 ? `${rest}か月` : ""}`;
}

/** 業務経歴から数えた、スキル1つの経験。業務で使っていなければ、どちらもない */
export type SkillUsage = {
  /** 経験年数。`3年` の形 */
  experience: string | undefined;
  /** 最後に使った時期。`2025-03` の形か「現在」 */
  lastUsed: string | undefined;
};

function countUsage(
  { name }: Skill,
  works: readonly Work[],
  now: YearMonth,
): SkillUsage {
  const periods = works
    .filter(({ stack }) => Object.values(stack).flat().includes(name))
    .map(({ period }) => period);
  if (periods.length === 0) {
    return { experience: undefined, lastUsed: undefined };
  }
  const ends = periods.map(({ end }) => end);
  return {
    experience: formatYears(countMonths(periods, now)),
    // 年月は桁がそろっているので、文字の順で最後のものがいちばん新しい
    lastUsed: ends.includes(undefined) ? "現在" : ends.sort().at(-1),
  };
}

/** スキルに、業務経歴から数えた経験を足す */
export function withUsage(
  skills: readonly Skill[],
  works: readonly Work[],
  now: YearMonth,
): (Skill & SkillUsage)[] {
  return skills.map((skill) => ({
    ...skill,
    ...countUsage(skill, works, now),
  }));
}

/** スキルの一覧。経験を足して、分類ごとにまとめる。画面とソースの両方を、ここから作る */
export const groupSkillsWithUsage = (
  skills: readonly Skill[],
  works: readonly Work[],
  now: YearMonth,
): SkillGroup<Skill & SkillUsage>[] =>
  groupSkills(withUsage(skills, works, now));
