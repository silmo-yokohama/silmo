// 仕様: SCR-contact

/**
 * 結果が出たときに、フォームの外（ターミナルなど）を触っているか。触っていたら、フォーカスを移さない。
 * Safari はボタンを押してもフォーカスが移らず、フォームを囲む箱に付く。囲む箱なら、ほかを触っているとはみなさない
 */
export const isElsewhere = <T extends { contains(other: T): boolean }>(
  active: T | null,
  form: T | null,
): boolean =>
  active !== null &&
  form !== null &&
  !form.contains(active) &&
  !active.contains(form);
