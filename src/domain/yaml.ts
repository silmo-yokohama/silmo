// 仕様: SCR-common

/** そのまま書くと、YAML で別の意味になる文字か形。数、日付、真偽、空、区切り、コメントに見えるもの */
const NEEDS_QUOTES =
  /^$|^[\s\-?:,[\]{}#&*!|>'"%@`]|:\s|:$|\s#|\s$|\n|^(true|false|null|yes|no|on|off|~)$|^[\d.+-]+$|^0[xob][\da-f]+$|^[\d.]+e[+-]?\d+$|^\.(inf|nan)$/i;

/** 値1つ。別の意味に読まれるときだけ、引用符で囲む */
export function scalar(value: string): string {
  return NEEDS_QUOTES.test(value) ? JSON.stringify(value) : value;
}

/** 1行に並べるリスト。例: `[Go, AWS]` */
function flowList(values: readonly string[]): string {
  const items = values.map((value) =>
    /[,[\]{}]/.test(value) ? JSON.stringify(value) : scalar(value),
  );
  return `[${items.join(", ")}]`;
}

/** 項目1つを1行にする。中身がなければ、行ごと出さない */
export function field(
  name: string,
  value: string | readonly string[] | undefined,
): string[] {
  if (value === undefined || value.length === 0) return [];
  return [
    `${name}: ${typeof value === "string" ? scalar(value) : flowList(value)}`,
  ];
}
