// 仕様: SCR-common
import { README } from "./files";

/** 開いたファイルを、開いた順の最後に足す。もう開いていれば、並びは変えない */
export const addTab = (tabs: readonly string[], file: string): string[] =>
  tabs.includes(file) ? [...tabs] : [...tabs, file];

/** 閉じられるか。README.md だけのときは、閉じても同じものが開くので閉じられない */
export const isClosable = (tabs: readonly string[], file: string) =>
  tabs.length > 1 || file !== README;

/**
 * タブを閉じたあとに残るタブと、前に出すファイル。
 * 前に出ているタブを閉じたら左隣を、左隣がなければ右隣を開く。1つも残らなければ README.md を開く
 */
export function closeTab(
  tabs: readonly string[],
  current: string,
  closing: string,
): { tabs: string[]; current: string } {
  const rest = tabs.filter((tab) => tab !== closing);
  if (rest.length === 0) return { tabs: rest, current: README };
  if (closing !== current) return { tabs: rest, current };
  const left = Math.max(0, tabs.indexOf(closing) - 1);
  return { tabs: rest, current: rest[left] ?? README };
}
