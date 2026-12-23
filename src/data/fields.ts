// 設計: DAT-careers, DAT-sandboxes, DAT-profile, ARC-guards
import {
  type Period,
  toDay,
  toMonthIndex,
  toYearMonth,
  type YearMonth,
} from "@/domain/year-month";

/**
 * microCMS から届いた1件か、カスタムフィールド1つ。
 * 空の項目の返り方が4通りあるので、下の関数で確かめるまで、中身の形を信じない
 */
export type Content = Readonly<Record<string, unknown>>;

const isContent = (value: unknown): value is Content =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** テキスト。空の文字は「ない」にする */
export function text(value: unknown): string | undefined {
  return typeof value === "string" ? value.trim() || undefined : undefined;
}

/** 複数選べるセレクト。何も選んでいなければ空になる */
export function choices(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item) => typeof item === "string")
    : [];
}

/** 1つだけ選ぶセレクト。microCMS は、1つでも配列で返す */
export const choice = (value: unknown): string | undefined => choices(value)[0];

/** 決まった言葉のどれかだけを通す */
export function oneOf<T extends string>(
  words: readonly T[],
  value: string | undefined,
): T | undefined {
  return words.find((word) => word === value);
}

/** 数。範囲の外と、整数でないものは「ない」にする */
export function integer(
  value: unknown,
  min: number,
  max: number,
): number | undefined {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
    ? value
    : undefined;
}

function date(value: unknown): Date | undefined {
  const parsed = new Date(text(value) ?? Number.NaN);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

/** 日付のうち、日本時間の年月だけを使う */
export function yearMonth(value: unknown): YearMonth | undefined {
  const parsed = date(value);
  return parsed && toYearMonth(parsed);
}

/** 日付のうち、日本時間の年月日を使う */
export function day(value: unknown): string | undefined {
  const parsed = date(value);
  return parsed && toDay(parsed);
}

/** 画面でリンクにする住所。`http` と `https` のほか（`javascript:` など）は「ない」にする */
export function webUrl(value: unknown): string | undefined {
  const url = text(value);
  return url && /^https?:\/\/\S+$/i.test(url) ? url : undefined;
}

/** カスタムフィールド。ないときは、中身のないものとして返す */
export const group = (value: unknown): Content =>
  isContent(value) ? value : {};

/** 繰り返し */
export const rows = (value: unknown): Content[] =>
  Array.isArray(value) ? value.filter(isContent) : [];

/**
 * 必ず入る項目を確かめる関数を作る。ないか、決まった形でなければ投げる。
 * 欠けたまま出すより、前に読めた中身を出し続けるほうがよいため
 * @param where どのデータか。記録から、直す所を探せるようにする
 */
export function mustHave(where: string) {
  return function must<T>(field: string, value: T | undefined): T {
    if (value === undefined || (Array.isArray(value) && value.length === 0)) {
      throw new Error(
        `microCMS の ${where} の ${field} がないか、決まった形ではありません`,
      );
    }
    return value;
  };
}

/**
 * `start` と `end` の期間。終わりが始まりより前なら、決まった形でないものとして投げる。
 * そのまま通すと、年数を数えるときに、その1件だけが黙って抜けるため
 * @param where どのデータか。`mustHave` と同じ
 */
export function period(where: string, content: Content): Period {
  const start = mustHave(where)("start", yearMonth(content["start"]));
  const end = yearMonth(content["end"]);
  if (end && toMonthIndex(end) < toMonthIndex(start)) {
    throw new Error(`microCMS の ${where} の end が、start より前です`);
  }
  return { start, end };
}
