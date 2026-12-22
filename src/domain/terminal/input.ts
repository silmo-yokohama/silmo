// 仕様: SCR-terminal
import { CLAUDE_BUTTONS } from './claude';
import { branchNames } from './git';
import { COMMANDS, ENTER_COMMAND, UP_COMMAND, type Shell, type TerminalData } from './lines';
import { scriptCommand, SCRIPTS } from './scripts';

/** 一度に並べる候補の数 */
const MAX_CANDIDATES = 6;

/** 「もしかして」で出す、打ち間違いの文字数の上限 */
const MAX_TYPOS = 2;

/** 何文字直せば同じになるか（レーベンシュタイン距離） */
function distance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

/** 打ち間違いにいちばん近い名前。遠すぎるときと、全部の文字が違うときは出さない */
export function closest(name: string, names: readonly string[]): string | undefined {
  const [best] = names
    .map((candidate) => ({ candidate, typos: distance(name, candidate) }))
    .filter(({ candidate, typos }) => typos <= MAX_TYPOS && typos < candidate.length)
    .sort((a, b) => a.typos - b.typos);
  return best?.candidate;
}

/** `???` のボタン。押すたびに、ジョークのコマンドのどれかを打つ */
export const JOKE_BUTTON = '???';

const idle = ({ place, up }: Shell): string[] => {
  if (place === 'claude') return [...CLAUDE_BUTTONS];
  if (place === 'container') {
    return ['help', 'whoami', 'works', 'projects', 'skills', 'contact', JOKE_BUTTON];
  }
  return up ? [ENTER_COMMAND, 'docker ps', 'docker compose down'] : [UP_COMMAND, 'docker ps'];
};

/** 補完と候補に使う、打てるコマンドの全部。ジョークのコマンドは、知っている人だけのものなので入れない */
function typeable(data: TerminalData, { place }: Shell): string[] {
  if (place === 'claude') return [...CLAUDE_BUTTONS];
  if (place === 'host') {
    return [ENTER_COMMAND, UP_COMMAND, 'docker compose down', 'docker ps', 'history', 'clear'];
  }
  const files = data.files.map(({ file }) => file);
  return [
    ...COMMANDS.map(({ name }) => name),
    ...data.works.map(({ id }) => `works ${id}`),
    ...data.projects.map(({ id }) => `projects ${id}`),
    ...files.map((file) => `code ${file}`),
    ...files.map((file) => `cat ${file}`),
    ...SCRIPTS.map(({ name }) => scriptCommand(name)),
    ...branchNames(data).map((name) => `git checkout ${name}`),
    'cat /etc/os-release',
    'uname -a',
    'uptime',
  ];
}

function matches(draft: string, data: TerminalData, shell: Shell): string[] {
  const typed = draft.trimStart().toLowerCase();
  return typeable(data, shell).filter((command) => command.toLowerCase().startsWith(typed));
}

/** プロンプトの下に並べる候補。何も打っていなければ、よく使うコマンドを出す */
export function candidates(draft: string, data: TerminalData, shell: Shell): string[] {
  if (!draft.trim()) return idle(shell);
  return matches(draft, data, shell)
    .filter((command) => command !== draft.trim())
    .slice(0, MAX_CANDIDATES);
}

/** Ctrl+C ですること。流れているものを止める、打ちかけの文を消す、`claude` を終わらせる、の順に当てはめる */
export function interrupt({
  playing,
  busy,
  place,
  draft,
  elsewhere,
  hidden,
  repeated,
  composing,
  selected,
  field,
}: {
  playing: boolean;
  /** 起動演出か、押したコマンドを打っている間 */
  busy: boolean;
  place: Shell['place'];
  draft: string;
  /** ターミナルの外の入力欄に打っているか */
  elsewhere: boolean;
  /** ターミナルを隠しているか。見えない所で、打ちかけの文を消さないように見分ける */
  hidden: boolean;
  /** 押しっぱなしで繰り返されたキーか。止めるつもりが、終わらせてしまわないように見分ける */
  repeated: boolean;
  /** 日本語の変換中か */
  composing: boolean;
  /** 画面の文字を選んでいるか */
  selected: boolean;
  /** 打っている欄で選んでいる範囲。欄の外なら `null`。メールアドレスの欄は、始まりも終わりも `null` になる */
  field: { start: number | null; end: number | null } | null;
}): 'stop' | 'erase' | 'exit' | null {
  // 選んでいるか分からない欄では、選んでいることにして、写すほうを先にする
  const copying = selected || (field && (field.start === null || field.start !== field.end));
  if (composing || copying) return null;
  if (playing) return 'stop';
  if (busy || elsewhere || hidden || repeated || place !== 'claude') return null;
  return draft ? 'erase' : 'exit';
}

/** ↑↓ で見ている履歴の番号と、見始める前に打ちかけていた文字 */
export type Recalled = { index: number; draft: string };

/** ↑↓ で履歴を動く。最後の ↓ で、打ちかけの文字に戻る。動けなければ `null` */
export function recall(
  history: readonly string[],
  recalled: Recalled | null,
  text: string,
  step: 1 | -1,
): { recalled: Recalled | null; text: string } | null {
  const draft = recalled?.draft ?? text;
  const index = (recalled?.index ?? history.length) + step;
  if (index < 0 || index > history.length) return null;
  if (index === history.length) return { recalled: null, text: draft };
  return { recalled: { index, draft }, text: history[index] };
}

/** Tab の補完。候補が1つならそれに、いくつかあれば同じ所まで進める */
export function complete(draft: string, data: TerminalData, shell: Shell): string {
  const found = matches(draft, data, shell);
  if (found.length === 0) return draft;
  const shared = found.reduce((a, b) => {
    let length = 0;
    while (length < a.length && a[length] === b[length]) length += 1;
    return a.slice(0, length);
  });
  return shared.length > draft.trimStart().length ? shared : draft;
}
