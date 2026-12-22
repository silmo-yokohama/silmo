// 仕様: SCR-play
import {
  error,
  muted,
  text,
  type ClaudeSession,
  type CommandContext,
  type OutputLine,
  type Result,
  type Step,
} from './lines';

/** `-p` に文を付けなかったときに、本物の Claude Code が出す文 */
const NO_PROMPT =
  'Error: Input must be provided either through stdin or as a prompt argument when using --print';

/** 使用量の警告と上限。本物の Claude Code が出す文の形のまま変えない */
const nearLimit = (resets: string) => `You've used 99% of your session limit · resets ${resets}`;
const hitLimit = (resets: string) => `You've hit your session limit · resets ${resets}`;

/** 上限が戻るまでの時間。待てなくはないけど、今日はもう終わり、と思う長さにした */
const HOURS_TO_RESET = 3;

/** 上限が戻る時刻。本物と同じ `2:00am` の書き方にする */
export function resetTime(now: Date): string {
  const hour = (now.getHours() + HOURS_TO_RESET) % 24;
  return `${hour % 12 || 12}:00${hour < 12 ? 'am' : 'pm'}`;
}

/** 送るたびの返事。`button` はそのときの候補で、押すだけで話がつながる。最後の返事のあとに、上限に当たる */
const TURNS = [
  { button: 'ボタンが動かない', reply: '直しました！テストもすべて通っています。' },
  {
    button: 'まだ動かない',
    reply: 'おっしゃる通りです。原因がわかったので、今度こそ直しました！',
  },
  { button: '直ってない', reply: '本当の原因がわかりました。あと1行直せば終わりです。' },
];
const AFTER_LIMIT = 'あと1行だけ';
const isOver = ({ turn }: ClaudeSession) => turn >= TURNS.length;

/** 考えている間に出す言葉。本物の Claude Code が出すものから選んだ。1回目は、いちばんよく知られたものから */
const FIRST_THOUGHTS = ['Pondering', 'Swooping'];
const THOUGHTS = [
  'Moonwalking',
  'Noodling',
  'Combobulating',
  'Flibbertigibbeting',
  'Boondoggling',
  'Percolating',
  'Shimmying',
];
/** 言葉1つを見せる時間（ミリ秒） */
const THINKING_TIME = 1100;

/** Claude Code を終わらせる文。候補に出すのは先頭の1つ */
const EXITS = ['/exit', '/quit', 'exit', 'quit', ':q', ':q!', ':wq'];
export const EXIT_CLAUDE = EXITS[0];

/** 入力欄の下に並べる候補 */
export const claudeButtons = (session: ClaudeSession): string[] => [
  TURNS[session.turn]?.button ?? AFTER_LIMIT,
  EXIT_CLAUDE,
];

/** 引用符で囲んだ文か、空白で区切った語。iPhone は引用符を “ ” に変えることがある */
const WORDS = /"[^"]*"|'[^']*'|“[^”]*”|\S+/g;
const isQuoted = (word: string) => /^(".*"|'.*'|“.*”)$/.test(word);

/** 送る文と、1回で終わるかを読み取る。引用符の中は、`-` で始まる語があっても文として扱う */
function parse(args: readonly string[]): { prompt: string; once: boolean } {
  const words = args.join(' ').match(WORDS) ?? [];
  const options = words.filter((word) => word.startsWith('-'));
  const prompt =
    words.find(isQuoted)?.slice(1, -1) ?? words.filter((word) => !word.startsWith('-')).join(' ');
  return { prompt: prompt.trim(), once: options.includes('-p') || options.includes('--print') };
}

/** `claude`。直したと言い続け、あと1行の所で使用量の上限に当たる。本物の Claude にはつながない */
export function claude(args: readonly string[], { now, random }: CommandContext): Result {
  const { prompt, once } = parse(args);
  const session = { turn: 0, resets: resetTime(now) };
  if (once) return { lines: [error(prompt ? hitLimit(session.resets) : NO_PROMPT)] };
  const welcome: OutputLine[] = [
    { kind: 'claude' },
    muted('本物のClaudeにはつながっていません。打った文字は、どこにも送りません。'),
    text(nearLimit(session.resets), 'warning'),
  ];
  if (!prompt) return { lines: welcome, shell: { place: 'claude', session } };
  const answer = chat(prompt, session, random);
  return {
    ...answer,
    lines: [...welcome, { kind: 'input', place: 'claude', text: prompt }, ...answer.lines],
    shell: { place: 'claude', session, ...answer.shell },
  };
}

/** 言葉を替えながら考えて、最後に1行を出す */
const think = (words: readonly string[], line: OutputLine): Step[] => [
  ...words.map((word, i) => ({ after: i === 0 ? 0 : THINKING_TIME, thinking: `${word}…` })),
  { after: THINKING_TIME, line },
];

/** Claude Code の入力欄に送った文への返事。何を送っても、順番どおりに返す */
export function chat(input: string, session: ClaudeSession, random: () => number): Result {
  const message = input.trim();
  if (!message) return { lines: [] };
  if (EXITS.includes(message)) {
    return {
      lines: isOver(session) ? [muted('残りの1行は、自分で直します。')] : [],
      shell: { place: 'container' },
    };
  }
  const limit = error(`● ${hitLimit(session.resets)}`);
  if (isOver(session)) return { lines: [limit] };

  const next = { ...session, turn: session.turn + 1 };
  const start = Math.floor(random() * THOUGHTS.length);
  const [first, second, last] = [0, 1, 2].map((i) => THOUGHTS[(start + i) % THOUGHTS.length]);
  return {
    lines: [],
    shell: { session: next },
    play: {
      name: 'claude',
      steps: [
        ...think(
          session.turn === 0 ? FIRST_THOUGHTS : [first, second],
          text(`● ${TURNS[session.turn].reply}`),
        ),
        ...(isOver(next) ? think([last], limit) : []),
      ],
    },
  };
}
