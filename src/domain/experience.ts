// 仕様: SCR-skills, SCR-readme
import { toMonthIndex, type Period, type YearMonth } from './year-month';

/**
 * 期間の月数。重なった月は1回だけ数え、始まりと終わりの月も入れる。進行中は今月まで
 * @param now 今月
 */
export function countMonths(periods: readonly Period[], now: YearMonth): number {
  const months = new Set<number>();
  for (const period of periods) {
    const last = toMonthIndex(period.end ?? now);
    for (let month = toMonthIndex(period.start); month <= last; month += 1) months.add(month);
  }
  return months.size;
}

/** 月数を年数にする。多めに見せないよう端数は切り捨てる */
export const toYears = (months: number) => Math.floor(months / 12);

/** 1か月以上の月数を、年数の言葉にする */
export function formatYears(months: number): string {
  return months < 12 ? '1年未満' : `${toYears(months)}年`;
}

export type SkillUsage = {
  months: number;
  /** 最後に使った年月。今も使っていれば `now`、業務で使っていなければ `null` */
  lastUsed: YearMonth | 'now' | null;
};

type UsedSkills = { period: Period; skills: readonly string[] };

/** スキル1つの経験を、業務経歴の期間から数える */
export function countSkillUsage(
  works: readonly UsedSkills[],
  skill: string,
  now: YearMonth,
): SkillUsage {
  const periods = works.filter((work) => work.skills.includes(skill)).map((work) => work.period);
  if (periods.length === 0) return { months: 0, lastUsed: null };

  const ends = periods.map((period) => period.end);
  const lastUsed = ends.includes(undefined)
    ? 'now'
    : (ends as YearMonth[]).reduce((a, b) => (toMonthIndex(a) >= toMonthIndex(b) ? a : b));
  return { months: countMonths(periods, now), lastUsed };
}

/** 画面に出す「最後に使った時期」 */
export function formatLastUsed(lastUsed: SkillUsage['lastUsed']): string {
  if (lastUsed === null) return '-';
  return lastUsed === 'now' ? '現在' : lastUsed;
}
