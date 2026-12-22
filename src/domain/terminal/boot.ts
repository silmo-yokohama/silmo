// 仕様: SCR-terminal
import { ENTER_COMMAND, UP_COMMAND, upLines, welcome, type OutputLine } from './lines';

/** 1文字を打つ間隔（ミリ秒）。人が速めに打つくらいで、読める速さにした */
const TYPE_INTERVAL = 45;
/** 打ち終わってから Enter までの間（ミリ秒） */
const ENTER_WAIT = 200;
/** コンテナが1つ立ち上がる間隔（ミリ秒） */
const START_WAIT = 380;

/** 起動演出の1こま。`after` ミリ秒待ってから、打ちかけの文字か行を出す */
export type BootStep = { after: number } & ({ typing: string } | { line: OutputLine });

const input = (text: string): OutputLine => ({ kind: 'input', place: 'host', text });

const typed = (command: string): BootStep[] => [
  ...Array.from(command, (_, i) => ({ after: TYPE_INTERVAL, typing: command.slice(0, i + 1) })),
  { after: ENTER_WAIT, line: input(command) },
];

/** 起動演出の流れ。最後の1こまが済んだら、コンテナの中に入る */
export function bootSteps(): BootStep[] {
  return [
    ...typed(UP_COMMAND),
    ...upLines().map((line) => ({ after: START_WAIT, line })),
    ...typed(ENTER_COMMAND),
  ];
}

/** 起動演出が済んだあとの画面。スキップしたときも、視差効果を減らす設定のときも、ここから始める */
export function bootedLines(motd: string): OutputLine[] {
  return [input(UP_COMMAND), ...upLines(), input(ENTER_COMMAND), ...welcome(motd)];
}
