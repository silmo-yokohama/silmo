// 仕様: SCR-play
import { baseName, SCRIPT_FOLDER } from "../files";
import type { CommandContext, Result } from "./commands";
import { error, muted, row, suggestion } from "./lines";
import { scriptCommand, scriptOf, SCRIPTS } from "./scripts";

/** 打った道筋の頭の `./` を外して、ツリーのファイルの道筋にそろえる */
const toFile = (typed: string) => typed.replace(/^\.\//, "");

/** フォルダと拡張子を外した名前 */
const stem = (file: string) => baseName(file).replace(/\.\w+$/, "");

/** フォルダを抜かしたり、拡張子を間違えたりして打った名前から、スクリプトを探す */
const guess = (typed: string) =>
  SCRIPTS.find(({ file }) => stem(file) === stem(typed));

const LIST_ROW = row("ls", "動かせるものを見る", `ls ${SCRIPT_FOLDER}`);

function suggest(typed: string) {
  const script = guess(typed);
  if (!script) return LIST_ROW;
  return suggestion([scriptCommand(script.file)]);
}

const commandNotFound = (name: string, typed: string): Result => ({
  lines: [error(`sh: ${name}: not found`), suggest(typed)],
});

/** `node {ファイル}`。ジョークスクリプトを流す */
export function node(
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
    lines: [error(`Error: Cannot find module '${typed}'`), suggest(typed)],
  };
}

/**
 * 入っていない `python` と `python3` で動かそうとしたら、`node` の形を教える。ほかの名前なら `undefined`。
 * コマンドの表（commands.ts の `CONTAINER_COMMANDS`）に入れると、コンテナの外で「コンテナの中にあります」と違う案内が出るので、ここで受ける
 */
export const python = (
  name: string,
  [typed = ""]: readonly string[],
): Result | undefined =>
  /^python3?$/.test(name) ? commandNotFound(name, typed) : undefined;

/** `./_script/neko.ts` のように、ファイルを直接打ったとき。スクリプトの名前でなければ `undefined` */
export function runDirectly(
  context: CommandContext,
  name: string,
): Result | undefined {
  if (scriptOf(toFile(name))) return node(context, [name]);
  return /\.\w+$/.test(name) && guess(name)
    ? commandNotFound(name, name)
    : undefined;
}
