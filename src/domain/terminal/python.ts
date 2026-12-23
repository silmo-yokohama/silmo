// 仕様: SCR-play
import { baseName, SCRIPT_FOLDER } from "../files";
import type { CommandContext, Result } from "./commands";
import { error, muted, row } from "./lines";
import { scriptCommand, scriptOf, SCRIPTS } from "./scripts";

/** 打った道筋の頭の `./` を外して、ツリーのファイルの道筋にそろえる */
const toFile = (typed: string) => typed.replace(/^\.\//, "");

/** フォルダを抜かして打った名前から、スクリプトを探す */
const guess = (typed: string) =>
  SCRIPTS.find(({ file }) => baseName(file) === baseName(typed));

const LIST_ROW = row("ls", "動かせるものを見る", `ls ${SCRIPT_FOLDER}`);

function suggest(typed: string) {
  const script = guess(typed);
  if (!script) return LIST_ROW;
  const command = scriptCommand(script.file);
  return row("もしかして", command, command);
}

/** `python {ファイル}`。ジョークスクリプトを流す */
export function python(
  { data, random }: CommandContext,
  [typed]: readonly string[],
): Result {
  if (!typed) {
    return {
      lines: [
        muted("話し相手がいないので、対話モードは開きません。"),
        LIST_ROW,
      ],
    };
  }
  const script = scriptOf(toFile(typed));
  if (script) {
    const name = baseName(script.file);
    return { lines: [], play: { name, steps: script.run(data, random) } };
  }
  return {
    lines: [
      error(
        `python: can't open file '${typed}': [Errno 2] No such file or directory`,
      ),
      suggest(typed),
    ],
  };
}

/** `./_script/neko.py` のように、ファイルを直接打ったとき。スクリプトの名前でなければ `undefined` */
export function runDirectly(
  context: CommandContext,
  name: string,
): Result | undefined {
  if (scriptOf(toFile(name))) return python(context, [name]);
  return guess(name)
    ? { lines: [error(`sh: ${name}: not found`), suggest(name)] }
    : undefined;
}
