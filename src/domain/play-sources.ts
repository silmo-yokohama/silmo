// 仕様: SCR-play
// 設計: ARC-layers
import { BUGFIX_BRANCHES } from "./branches";
import type { Problem } from "./files";
import { FIXED_CONFIGS } from "./repository-files";
import type { TerminalData } from "./terminal/lines";
import { SCRIPTS } from "./terminal/scripts";

type PlaySource = { source: string; problems?: readonly Problem[] };

/** いつも同じ中身のもの。ブラウザに持たせる */
const FIXED = new Map<string, PlaySource>([
  ...Object.entries(FIXED_CONFIGS).map(
    ([file, source]) => [file, { source }] as const,
  ),
  ...SCRIPTS.map(({ file, source }) => [file, { source }] as const),
  ...BUGFIX_BRANCHES.flatMap(({ files }) =>
    files.map(({ file, ...rest }) => [file, rest] as const),
  ),
]);

/** 住所のない遊びのファイルの中身。ほかのファイルなら `undefined` */
export function playSource(
  file: string,
  { sources }: Pick<TerminalData, "sources">,
): PlaySource | undefined {
  const source = sources[file];
  return source === undefined ? FIXED.get(file) : { source };
}
