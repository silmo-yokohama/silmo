// 仕様: SCR-play
import { baseName, SCRIPT_FOLDER } from "../files";
import type { CommandContext, Result, Run } from "./commands";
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

/** コンテナに入っていない、ほかの言語のコマンド。スクリプトを動かそうとしていたら、`node` の形を教える */
export const otherRuntime =
  (name: string): Run =>
  (_, [typed = ""]) =>
    commandNotFound(name, typed);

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
