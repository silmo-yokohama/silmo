// 仕様: SCR-work, SCR-skills
// 設計: DAT-careers

/** 年月。`2024-09` の形 */
export type YearMonth = `${number}-${number}`;

/** 期間。`end` がなければ、終わりの月が入っていない */
export type Period = { start: YearMonth; end: YearMonth | undefined };

/** 西暦0年1月からの月の数。月数を数えるときと、並べるときに使う */
export function toMonthIndex(value: YearMonth): number {
  const [year, month] = value.split("-").map(Number);
  if (!year || !month) throw new Error(`年月の形が違います: ${value}`);
  return year * 12 + month - 1;
}

/** 日本との時差。日本に夏時間はないので、足すだけで済む */
const JAPAN_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * 日時を、日本の日付（`2026-02-01` の形）にする。
 * サーバーは世界標準時で動き、microCMS も世界標準時で返す。そのまま読むと、日本の0時が前の日になるため
 */
export function toDay(date: Date): string {
  return new Date(date.getTime() + JAPAN_OFFSET_MS).toISOString().slice(0, 10);
}

/** 日時を、日本の年月にする */
export function toYearMonth(date: Date): YearMonth {
  return toDay(date).slice(0, 7) as YearMonth;
}

/**
 * 画面とソースに出す期間。例: `2024-09 → 現在`
 * @param ongoing 終わりの月がないとき、続いているものとして「現在」と出すか。出さないなら、始まりの月だけになる
 */
export function formatPeriod({ start, end }: Period, ongoing = true): string {
  const last = end ?? (ongoing ? "現在" : undefined);
  return last ? `${start} → ${last}` : start;
}
