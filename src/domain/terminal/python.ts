// 仕様: SCR-play
import { row, text, type CommandContext, type Result } from './lines';
import { SCRIPT_FOLDER, scriptCommand, scriptFile, scriptOf, SCRIPTS } from './scripts';

/** フォルダを抜かして打った名前から、`_script/` の中のスクリプトを探す */
const guess = (typed: string) =>
  SCRIPTS.find(({ name }) => name === typed.slice(typed.lastIndexOf('/') + 1));

const suggest = (typed: string) => {
  const script = guess(typed);
  return script
    ? row('もしかして', scriptCommand(script.name), scriptCommand(script.name))
    : row('ls', '動かせるものを見る', `ls ${SCRIPT_FOLDER}`);
};

/** `python {ファイル}`。ジョークスクリプトを流す */
export function python([file]: string[], { data, random }: CommandContext): Result {
  if (!file) {
    return {
      lines: [
        text('話し相手がいないので、対話モードは開きません。', 'muted'),
        row('ls', '動かせるものを見る', `ls ${SCRIPT_FOLDER}`),
      ],
    };
  }
  const script = scriptOf(file.replace(/^\.\//, ''));
  if (script) return { lines: [], play: { name: script.name, steps: script.run(data, random) } };
  return {
    lines: [
      text(`python: can't open file '${file}': [Errno 2] No such file or directory`, 'error'),
      suggest(file),
    ],
  };
}

/** `./_script/soreppoi.py` のように、ファイルを直接打ったとき。スクリプトの名前でなければ `null` */
export function runDirectly(name: string, context: CommandContext): Result | null {
  const script = guess(name);
  if (!script) return null;
  if (name.replace(/^\.\//, '') === scriptFile(script.name)) return python([name], context);
  return { lines: [text(`sh: ${name}: not found`, 'error'), suggest(name)] };
}
