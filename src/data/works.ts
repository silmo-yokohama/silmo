// 設計: DAT-careers
import { sortWorks, type Work } from '@/domain/work';
import { toYearMonth } from '@/domain/year-month';

import { CAREER_FIELDS, toWork, type CareerContent } from './convert';
import { fetchList, hasMicrocms } from './microcms';
import { SAMPLE_WORK } from './samples';

/** 業務経歴を新しい順に返す。項目のそろった画面を見られるように、最後に見本を1件足す */
export async function getWorks(): Promise<Work[]> {
  const contents = hasMicrocms()
    ? await fetchList<CareerContent>('careers', { fields: CAREER_FIELDS })
    : [];
  return sortWorks([...contents.map(toWork), SAMPLE_WORK], toYearMonth(new Date()));
}
