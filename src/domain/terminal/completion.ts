// 仕様: SCR-terminal, SCR-learning, SCR-play
import { CLAUDE_EXAMPLES } from "./claude";
import { branchNames, CHECKOUT } from "./git";
import { wordsOf } from "./input";
import {
  COMMANDS,
  DOWN_COMMAND,
  ENTER_COMMAND,
  HOST_COMMANDS,
  isHiddenCommand,
  PS_COMMAND,
  type Shell,
  type TerminalData,
  UP_COMMAND,
} from "./lines";

/** 一度に並べる候補の数 */
const MAX_ITEMS = 8;

/** 選ぶたびに、ジョークのコマンドのどれかを打つ候補 */
export const JOKE_ITEM = "???";

export type CompletionItem = {
  /** 一覧に出す名前。打っている言葉と見比べるのもこれ */
  name: string;
  /** 名前に添える説明。なければ空 */
  note: string;
  /** 選んだときに、打つ行に入れる文字 */
  line: string;
  /** 後ろに続きが要るもの（`code` など）。選んでも動かさない */
  unfinished?: true;
};

/** 打つ行の下に出す一覧 */
export type Completion = {
  title: string;
  /** 打っている言葉。一覧の名前の、頭の同じ所を太くする */
  word: string;
  items: readonly CompletionItem[];
  /** 並べきれなかった数 */
  rest: number;
};

/** 見出しと、その下に並べうるもの */
type Source = { title: string; items: readonly CompletionItem[] };

/** そのまま動かせる候補 */
const ready = (name: string, note = ""): CompletionItem => ({
  name,
  note,
  line: name,
});
/** 後ろに続きを打つ候補。続きを打てるように、空白まで入れる */
const unfinished = (name: string, note: string): CompletionItem => ({
  name,
  note,
  line: `${name} `,
  unfinished: true,
});

type Argument = {
  title: string;
  /** 続きを打たないと動かないか */
  required?: true;
  /** 並べるもの。名前と説明の組 */
  choices: (data: TerminalData) => [name: string, note: string][];
};

const FILE: Argument = {
  title: "ファイル",
  required: true,
  choices: ({ files }) => files.map(({ file, label = "" }) => [file, label]),
};

/** 後ろに続きを打てるコマンドと、その続き */
const ARGUMENTS: ReadonlyMap<string, Argument> = new Map([
  [
    "works",
    {
      title: "業務経歴",
      choices: ({ works }) => works.map(({ id, title }) => [id, title]),
    },
  ],
  [
    "projects",
    {
      title: "個人開発",
      choices: ({ projects }) => projects.map(({ id, name }) => [id, name]),
    },
  ],
  ["code", FILE],
  ["cat", FILE],
  [
    CHECKOUT,
    {
      title: "ブランチ",
      required: true,
      choices: (data) => branchNames(data).map((name) => [name, ""]),
    },
  ],
]);

/** コンテナの中で打てるコマンド。`help` に出ない `git checkout` も、ブランチの名前を選べるように足す */
const commandItems: readonly CompletionItem[] = [
  ...COMMANDS,
  { name: CHECKOUT, summary: "ブランチを切り替える" },
].map(({ name, summary, note = summary }: (typeof COMMANDS)[number]) =>
  ARGUMENTS.get(name)?.required ? unfinished(name, note) : ready(name, note),
);

const pickCommands = (names: readonly string[]) =>
  names.flatMap(
    (name) => commandItems.find((item) => item.name === name) ?? [],
  );

/** 何も打っていないときに並べるもの */
const idleItems = ({ place, up }: Shell): readonly CompletionItem[] => {
  if (place === "container") {
    return [
      ...pickCommands([
        "help",
        "whoami",
        "works",
        "projects",
        "skills",
        "contact",
      ]),
      ready(JOKE_ITEM, "おまかせで何か打つ"),
    ];
  }
  return (
    up ? [ENTER_COMMAND, PS_COMMAND, DOWN_COMMAND] : [UP_COMMAND, PS_COMMAND]
  ).map((command) => ready(command));
};

/** 今打っている言葉と、そこに並べうるもの */
function sourceOf(
  typed: string,
  data: TerminalData,
  shell: Shell,
): Source & { word: string } {
  if (shell.place === "claude") {
    const items = CLAUDE_EXAMPLES.map((message) => ready(message));
    return { title: "入力の例", items, word: typed };
  }
  const title = "コマンド";
  if (!typed) return { title, items: idleItems(shell), word: "" };
  if (shell.place === "host") {
    const items = [
      ...HOST_COMMANDS.map((command) => ready(command)),
      ...pickCommands(["history", "clear"]),
    ];
    return { title, items, word: typed };
  }
  // 最後の空白で、打ち終わったコマンドと、打っている言葉に分ける
  const space = typed.lastIndexOf(" ") + 1;
  const command = wordsOf(typed.slice(0, space)).join(" ");
  const word = typed.slice(space);
  const next = ARGUMENTS.get(command);
  if (!next) {
    const items = commandItems.filter(
      ({ name }) => !isHiddenCommand(name, data),
    );
    return { title, items, word: typed };
  }
  const items = next.choices(data).map(([name, note]) => ({
    name,
    note,
    line: `${command} ${name}`,
  }));
  return { title: next.title, items, word };
}

/** 打つ行の下に並べる候補。zsh と同じで、今打っている言葉だけを補う。1つもなければ `null` */
export function completionOf(
  draft: string,
  data: TerminalData,
  shell: Shell,
): Completion | null {
  const { title, items, word } = sourceOf(draft.trimStart(), data, shell);
  const typed = word.toLowerCase();
  const found = items.filter(
    ({ name }) => name !== word && name.toLowerCase().startsWith(typed),
  );
  if (found.length === 0) return null;
  return {
    title,
    word,
    items: found.slice(0, MAX_ITEMS),
    rest: Math.max(0, found.length - MAX_ITEMS),
  };
}

/** 候補を選んだときにすること。続きが要るものは打つ行に入れ、ほかは動かす。`joke` は、おまかせで打つコマンド */
export const choiceOf = (
  { line, unfinished }: CompletionItem,
  joke: string,
): { type: "insert" | "run"; line: string } => ({
  type: unfinished ? "insert" : "run",
  line: line === JOKE_ITEM ? joke : line,
});

/** Enter を、打つ行の文字を動かすのではなく、押したのと同じに受ける候補か */
export const isChosenByEnter = ({ line, unfinished }: CompletionItem) =>
  unfinished === true || line === JOKE_ITEM;

/** Tab と矢印で動いた先の番号。選び始めは先頭で、端まで行ったら反対の端へ回る */
export const nextIndex = (
  length: number,
  index: number | undefined,
  step: 1 | -1,
): number => (index === undefined ? 0 : (index + step + length) % length);
