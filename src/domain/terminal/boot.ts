// 仕様: SCR-terminal
import { formatYears } from "../experience";
import {
  ENTER_COMMAND,
  type OutputLine,
  type Step,
  type TerminalData,
  text,
  typingSteps,
  UP_COMMAND,
  upLines,
} from "./lines";

/** 1文字を打つ間隔（ミリ秒）。人が速めに打つくらいで、読める速さにした */
const TYPE_INTERVAL = 45;
/** 打ち終わってから Enter までの間（ミリ秒） */
const ENTER_WAIT = 200;
/** コンテナが1つ立ち上がる間隔（ミリ秒） */
const START_WAIT = 380;
/** ログインの行が出てから打ち始めるまで（ミリ秒） */
const LOGIN_WAIT = 500;

/** コンテナの中に入ったときのあいさつ */
export const welcome = (
  { profile, careerMonths }: TerminalData,
  motd: string,
): OutputLine[] => [
  { kind: "logo" },
  text(`${profile.title}。開発経験は${formatYears(careerMonths)}。`),
  text(motd, "ok"),
  text(
    "Welcome. help でコマンド一覧。下の候補やファイルを押しても動きます。",
    "muted",
  ),
];

const input = (command: string): OutputLine => ({
  kind: "input",
  place: "host",
  text: command,
});

/** ターミナルを開いたときの行。`Last login: Tue Dec 22 on ttys001` の形 */
const login = (now: Date) =>
  text(`Last login: ${now.toDateString().slice(0, 10)} on ttys001`, "muted");

const typed = (command: string, wait: number): Step[] =>
  typingSteps(command, {
    place: "host",
    wait,
    interval: TYPE_INTERVAL,
    enterWait: ENTER_WAIT,
  });

/** 起動演出の流れ。最後の1こまが済んだら、コンテナの中に入る */
export const bootSteps = (now: Date): Step[] => [
  { after: 0, line: login(now) },
  ...typed(UP_COMMAND, LOGIN_WAIT),
  ...upLines().map((line) => ({ after: START_WAIT, line })),
  ...typed(ENTER_COMMAND, TYPE_INTERVAL),
];

/** 開いたときに流すこま。起動演出を切ったときと、視差効果を減らす設定のときは、流さずに済んだ所から始める */
export const openingSteps = (
  now: Date,
  { bootAnimation, reduced }: { bootAnimation: boolean; reduced: boolean },
): Step[] => (bootAnimation && !reduced ? bootSteps(now) : []);

/** 起動演出が済んだあとの画面。スキップしたときも、`openingSteps` が何も流さないときも、ここから始める */
export const bootedLines = (
  data: TerminalData,
  motd: string,
  now: Date,
): OutputLine[] => [
  login(now),
  input(UP_COMMAND),
  ...upLines(),
  input(ENTER_COMMAND),
  ...welcome(data, motd),
];

/** 押したコマンドを打って見せる時間（ミリ秒）。長いコマンドでも、待たされたと感じない長さにした */
const PRESS_TIME = 280;
const PRESS_INTERVAL = 20;

/** 候補や出力の行を押したときに、打ったように見せる流れ。長いコマンドは、何文字かずつ打つ */
export function pressSteps(command: string): Step[] {
  const size = Math.ceil((command.length * PRESS_INTERVAL) / PRESS_TIME);
  return Array.from({ length: Math.ceil(command.length / size) }, (_, i) => ({
    after: PRESS_INTERVAL,
    typing: command.slice(0, (i + 1) * size),
  }));
}

/**
 * 流れを、間を空けながら1こまずつ出す。最後まで出したら `onEnd` を呼ぶ
 * @returns 途中で止める関数
 */
export function playSteps(
  steps: readonly Step[],
  onStep: (step: Step) => void,
  onEnd: () => void,
): () => void {
  let timer: ReturnType<typeof setTimeout>;
  const next = (index: number) => {
    const step = steps[index];
    timer = setTimeout(() => {
      if (!step) return onEnd();
      onStep(step);
      next(index + 1);
    }, step?.after ?? 0);
  };
  next(0);
  return () => clearTimeout(timer);
}
