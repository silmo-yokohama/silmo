// 仕様: SCR-work, SCR-skills

/** 年月。`2024-09` の形 */
export type YearMonth = `${number}-${number}`;

/** 期間。`end` がなければ進行中 */
export type Period = { start: YearMonth; end?: YearMonth };

const PATTERN = /^(\d{4})-(\d{2})$/;

/** 西暦0年1月からの月の数。足し引きと比べるのに使う */
export function toMonthIndex(value: YearMonth): number {
  const match = PATTERN.exec(value);
  if (!match) throw new Error(`年月の形が違います: ${value}`);
  return Number(match[1]) * 12 + Number(match[2]) - 1;
}

/**
 * 日時を日本の年月にする。
 * サーバーは世界標準時で動き、microCMS も日本の0時を前の日の15時として返すため、時差を入れて数える
 */
export function toYearMonth(date: Date): YearMonth {
  const japan = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  const month = String(japan.getUTCMonth() + 1).padStart(2, '0');
  return `${japan.getUTCFullYear()}-${month}` as YearMonth;
}

/** 画面に出す期間。例: `2024-09 → 現在` */
export function formatPeriod(period: Period): string {
  return `${period.start} → ${period.end ?? '現在'}`;
}
