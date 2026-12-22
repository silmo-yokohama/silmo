// 仕様: SCR-works, SCR-work
import { toMonthIndex, type Period, type YearMonth } from './year-month';

/** 中身の出どころ。`partial` は項目がそろっていないデータ、`sample` は架空の見本 */
export type Origin = 'full' | 'partial' | 'sample';

/** 中身だけを見た人が実績と取り違えないように、見本の名前には印を付ける */
export const markSample = (name: string, origin: Origin): string =>
  origin === 'sample' ? `${name}（見本）` : name;

export const STACK_KINDS = ['frontend', 'backend', 'infra', 'tools'] as const;
export type StackKind = (typeof STACK_KINDS)[number];

/** 業務経歴1件。項目の意味は DAT-careers */
export type Work = {
  id: string;
  origin: Origin;
  period: Period;
  title: string;
  role: string;
  stack: Partial<Record<StackKind, string[]>>;
  client?: string;
  industry?: string;
  contract?: string;
  phases?: string[];
  teamSize?: number;
  summary?: string;
  story?: { problem?: string; action?: string; result?: string };
  aside?: string;
};

/** 新しい順。始まりが同じなら、進行中か終わりの遅いほうを先にする。見本はいつも最後 */
export function sortWorks(works: readonly Work[], now: YearMonth): Work[] {
  const end = (work: Work) => toMonthIndex(work.period.end ?? now);
  return [...works].sort(
    (a, b) =>
      Number(a.origin === 'sample') - Number(b.origin === 'sample') ||
      toMonthIndex(b.period.start) - toMonthIndex(a.period.start) ||
      end(b) - end(a),
  );
}

/** 本物が1件でもあれば、架空の見本を外す */
export function withoutSamples<T extends { origin: Origin }>(works: readonly T[]): readonly T[] {
  const real = works.filter((work) => work.origin !== 'sample');
  return real.length > 0 ? real : works;
}

/** 経験年数を数えるときに使う業務経歴 */
export function countableWorks(works: readonly Work[]): { period: Period; skills: string[] }[] {
  return withoutSamples(works).map((work) => ({
    period: work.period,
    skills: Object.values(work.stack).flat(),
  }));
}
