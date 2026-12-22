// 仕様: SCR-play
import { BUGFIX_BRANCHES } from './branches';
import { scriptFile, SCRIPTS } from './terminal/scripts';

/** 住所のないファイルのうち、いつも同じ中身のもの */
export const FIXED_SOURCES: Record<string, string> = Object.fromEntries([
  ...SCRIPTS.map(({ name, source }) => [scriptFile(name), source]),
  ...BUGFIX_BRANCHES.flatMap(({ files }) => files.map(({ file, source }) => [file, source])),
]);
