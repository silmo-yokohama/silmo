// 仕様: SCR-terminal
import {
  COMMANDS,
  DOWN_COMMAND,
  ENTER_COMMAND,
  type Shell,
  type TerminalData,
  UP_COMMAND,
} from "./lines";

/** 一度に並べる候補の数 */
const MAX_CANDIDATES = 6;

/** 「もしかして」で出す、打ち間違いの文字数の上限 */
const MAX_TYPOS = 2;

/** 何文字直せば同じになるか（レーベンシュタイン距離） */
function distance(a: string, b: string): number {
  /** `a` の途中までを、`b` の頭から j 文字に直すときの数 */
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (const [i, letter] of [...a].entries()) {
    const current = [i + 1];
    for (const [j, other] of [...b].entries()) {
      current.push(
        Math.min(
          previous[j + 1]! + 1,
          current[j]! + 1,
          previous[j]! + Number(letter !== other),
        ),
      );
    }
    previous = current;
  }
  return previous.at(-1)!;
}

/** 打ち間違いにいちばん近い名前。遠すぎるときと、全部の文字が違うときは出さない */
export function closest(
  name: string,
  names: readonly string[],
): string | undefined {
  const [best] = names
    .map((candidate) => ({ candidate, typos: distance(name, candidate) }))
    .filter(
      ({ candidate, typos }) =>
        typos <= MAX_TYPOS && typos < Math.max(name.length, candidate.length),
    )
    .sort((a, b) => a.typos - b.typos);
  return best?.candidate;
}

/** 何も打っていないときの候補 */
const idle = ({ place, up }: Shell): string[] => {
  if (place === "container") {
    return ["help", "whoami", "works", "projects", "skills", "contact"];
  }
  return up
    ? [ENTER_COMMAND, "docker ps", DOWN_COMMAND]
    : [UP_COMMAND, "docker ps"];
};

/** 補完と候補に使う、打てるコマンドの全部。`help` に出ない隠しコマンドは、見つけた人だけのものなので入れない */
function typeable(
  { files, works, projects }: TerminalData,
  place: Shell["place"],
): string[] {
  if (place === "host") {
    return [
      ENTER_COMMAND,
      UP_COMMAND,
      DOWN_COMMAND,
      "docker ps",
      "history",
      "clear",
    ];
  }
  return [
    ...COMMANDS.map(({ name }) => name),
    ...works.map(({ id }) => `works ${id}`),
    ...projects.map(({ id }) => `projects ${id}`),
    ...files.map(({ file }) => `code ${file}`),
    ...files.map(({ file }) => `cat ${file}`),
  ];
}

function matches(draft: string, data: TerminalData, { place }: Shell) {
  const typed = draft.trimStart().toLowerCase();
  return typeable(data, place).filter((command) =>
    command.toLowerCase().startsWith(typed),
  );
}

/** プロンプトの下に並べる候補。何も打っていなければ、よく使うコマンドを出す */
export function candidates(
  draft: string,
  data: TerminalData,
  shell: Shell,
): string[] {
  if (!draft.trim()) return idle(shell);
  return matches(draft, data, shell)
    .filter((command) => command !== draft.trim())
    .slice(0, MAX_CANDIDATES);
}

/** Tab の補完。候補が1つならそれに、いくつかあれば同じ所まで進める */
export function complete(
  draft: string,
  data: TerminalData,
  shell: Shell,
): string {
  const found = matches(draft, data, shell);
  if (found.length === 0) return draft;
  const shared = found.reduce((a, b) => {
    let length = 0;
    while (length < a.length && a[length] === b[length]) length += 1;
    return a.slice(0, length);
  });
  return shared.length > draft.trimStart().length ? shared : draft;
}

/** 打つ欄の変わり方から、Enter を押したかを見分ける。キーで見ると、変換を確定する Enter や、Android の変換中の Enter を取り違える */
export const isEnter = (event: object): boolean =>
  "inputType" in event && event.inputType === "insertLineBreak";

/** 貼り付けた文字に入っている改行を取る。カーソルは、取った分だけ前にずらす */
export function oneLine(
  text: string,
  caret: number,
): { text: string; caret: number } {
  const join = (part: string) => part.replace(/[\r\n]/g, "");
  return { text: join(text), caret: join(text.slice(0, caret)).length };
}

/** ↑↓ で見ている履歴の番号と、見始める前に打ちかけていた文字 */
export type Recalled = { index: number; draft: string };

/** ↑↓ で履歴を動く。最後の ↓ で、打ちかけの文字に戻る。動けなければ `undefined` */
export function recall(
  history: readonly string[],
  recalled: Recalled | undefined,
  draft: string,
  step: 1 | -1,
): { recalled: Recalled | undefined; text: string } | undefined {
  const index = (recalled?.index ?? history.length) + step;
  const started = recalled?.draft ?? draft;
  if (index === history.length) return { recalled: undefined, text: started };
  const found = history[index];
  return found === undefined
    ? undefined
    : { recalled: { index, draft: started }, text: found };
}
