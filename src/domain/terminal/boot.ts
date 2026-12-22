// 仕様: SCR-terminal
import {
  ENTER_COMMAND,
  text,
  UP_COMMAND,
  upLines,
  welcome,
  type Greeting,
  type OutputLine,
  type Step,
} from './lines';

/** 1文字を打つ間隔（ミリ秒）。人が速めに打つくらいで、読める速さにした */
const TYPE_INTERVAL = 45;
/** 打ち終わってから Enter までの間（ミリ秒） */
const ENTER_WAIT = 200;
/** コンテナが1つ立ち上がる間隔（ミリ秒） */
const START_WAIT = 380;
/** ログインの行が出てから打ち始めるまで（ミリ秒） */
const LOGIN_WAIT = 500;

const input = (command: string): OutputLine => ({ kind: 'input', place: 'host', text: command });

/** ターミナルを開いたときの行。`Last login: Tue Dec 22 on ttys001` の形 */
const login = (now: Date) =>
  text(`Last login: ${now.toDateString().slice(0, 10)} on ttys001`, 'muted');

const typed = (command: string, wait = TYPE_INTERVAL): Step[] => [
  ...Array.from(command, (_, i) => ({
    after: i === 0 ? wait : TYPE_INTERVAL,
    typing: command.slice(0, i + 1),
  })),
  { after: ENTER_WAIT, line: input(command) },
];

/** 起動演出の流れ。最後の1こまが済んだら、コンテナの中に入る */
export function bootSteps(now: Date): Step[] {
  return [
    { after: 0, line: login(now) },
    ...typed(UP_COMMAND, LOGIN_WAIT),
    ...upLines().map((line) => ({ after: START_WAIT, line })),
    ...typed(ENTER_COMMAND),
  ];
}

/** 起動演出が済んだあとの画面。スキップしたときも、視差効果を減らす設定のときも、ここから始める */
export function bootedLines(greeting: Greeting, now: Date): OutputLine[] {
  return [login(now), input(UP_COMMAND), ...upLines(), input(ENTER_COMMAND), ...welcome(greeting)];
}
