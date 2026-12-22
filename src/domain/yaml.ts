// 仕様: SCR-common

/** そのまま書くと YAML で別の意味になる文字か形 */
const NEEDS_QUOTES =
  /^$|^[\s\-?:,[\]{}#&*!|>'"%@`]|: |:$| #|\s$|^(true|false|null|yes|no|on|off|~)$|^[\d.+-]+$/i;

/** 値1つ。文字は、要るときだけ引用符で囲む */
export function scalar(value: string | number): string {
  if (typeof value === 'number') return String(value);
  return NEEDS_QUOTES.test(value) || value.includes('\n') ? JSON.stringify(value) : value;
}

/** 1行に並べるリスト。例: `[Go, AWS]` */
export function flowList(values: readonly string[]): string {
  const items = values.map((value) =>
    /[,[\]{}]/.test(value) ? JSON.stringify(value) : scalar(value),
  );
  return `[${items.join(', ')}]`;
}

/** 中身のある項目だけを1行にする */
export function field(
  name: string,
  value: string | number | readonly string[] | undefined,
): string[] {
  if (value === undefined || (Array.isArray(value) && value.length === 0)) return [];
  if (typeof value === 'string' || typeof value === 'number') return [`${name}: ${scalar(value)}`];
  return [`${name}: ${flowList(value)}`];
}
