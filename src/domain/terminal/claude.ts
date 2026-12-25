// 仕様: SCR-play
import type { CommandContext, Result } from "./commands";
import {
  EDITOR_EXITS,
  error,
  muted,
  type OutputLine,
  type Step,
} from "./lines";

/** `-p` に文を付けなかったときに、本物の Claude Code が出す文 */
const NO_PROMPT =
  "Error: Input must be provided either through stdin or as a prompt argument when using --print";

/** 上限が戻るまでの時間。いつ送っても同じ */
const HOURS_TO_RESET = 6;

/** 使用量の上限のエラー。本物の Claude Code が出す文の形のまま変えない */
export function sessionLimit(now: Date): string {
  const resets = new Date(now.getTime() + HOURS_TO_RESET * 60 * 60 * 1000);
  const hour = resets.getHours();
  // ちょうどの時刻では、本物と同じように分を省く
  const minutes = resets.getMinutes();
  const minute = minutes ? `:${String(minutes).padStart(2, "0")}` : "";
  return `You've hit your session limit · resets ${hour % 12 || 12}${minute}${hour < 12 ? "am" : "pm"}`;
}

/** 考えている間に出す言葉。本物の Claude Code が出すものから選んだ */
const THOUGHTS = [
  "Pondering",
  "Cerebrating",
  "Moonwalking",
  "Noodling",
  "Combobulating",
  "Flibbertigibbeting",
  "Boondoggling",
  "Percolating",
  "Shimmying",
  "Swooping",
  "Simmering",
  "Moseying",
  "Wandering",
  "Tinkering",
  "Sautéing",
  "Crunching",
  "Puttering",
  "Swirling",
  "Vibing",
  "Fermenting",
  "Hatching",
];
/** 考える時間の下限と上限、言葉1つを見せるおよその時間（ミリ秒） */
const MIN_THINKING = 3000;
const MAX_THINKING = 10000;
const THOUGHT_TIME = 2000;

/** 言葉をランダムに替えながら考えて、最後に1行を出す */
function think(line: OutputLine, random: () => number): Step[] {
  const time = MIN_THINKING + random() * (MAX_THINKING - MIN_THINKING);
  const count = Math.ceil(time / THOUGHT_TIME);
  const rest = [...THOUGHTS];
  const words = Array.from({ length: count }, () =>
    rest.splice(Math.floor(random() * rest.length), 1),
  ).flat();
  return [
    ...words.map((word, i) => ({
      after: i === 0 ? 0 : time / count,
      thinking: `${word}…`,
    })),
    { after: time / count, line },
  ];
}

/** Claude Code を終わらせる文のうち、候補に出すもの */
export const EXIT_CLAUDE = "/exit";
const EXITS = [EXIT_CLAUDE, "/quit", "exit", "quit", ...EDITOR_EXITS];

/** 入力欄の下に並べる候補 */
export const CLAUDE_EXAMPLES: readonly string[] = [
  "バグを直して",
  "divを真ん中に置いて",
  EXIT_CLAUDE,
];

/** 引用符で囲んだ文か、空白で区切った語。iPhone は引用符を “ ” や ‘ ’ に変えることがある。don’t の ’ では閉じない */
const WORDS = /"[^"]*"|'[^']*'|“[^”]*”|‘.*?’(?=\s|$)|\S+/g;
const isQuoted = (word: string) => /^(".*"|'.*'|“.*”|‘.*’)$/.test(word);

/** 後ろの語を値に取るオプション。その値は、送る文ではない */
const OPTIONS_WITH_VALUE = [
  "--model",
  "--output-format",
  "--permission-mode",
  "--system-prompt",
  "--append-system-prompt",
  "--allowedTools",
  "--disallowedTools",
  "--add-dir",
  "--mcp-config",
  "--settings",
  "--resume",
  "-r",
];

/** 送る文と、1回で終わるかを読み取る。引用符の中は、`-` で始まる語があっても文として扱う */
function parse(args: readonly string[]): { prompt: string; once: boolean } {
  const all = args.join(" ").match(WORDS) ?? [];
  const words = all.filter(
    (_, i) => !OPTIONS_WITH_VALUE.includes(all[i - 1] ?? ""),
  );
  const prompt =
    words.find(isQuoted)?.slice(1, -1) ??
    words.filter((word) => !word.startsWith("-")).join(" ");
  return {
    prompt: prompt.trim(),
    once: words.includes("-p") || words.includes("--print"),
  };
}

/** `claude`。考えるだけ考えて、使用量の上限に当たる。本物の Claude にはつながない */
export function claude(
  context: CommandContext,
  args: readonly string[],
): Result {
  const { prompt, once } = parse(args);
  if (once)
    return { lines: [error(prompt ? sessionLimit(context.now) : NO_PROMPT)] };
  const welcome: OutputLine[] = [
    { kind: "claude" },
    muted("本物のClaudeではありません。入力は送信しません。"),
  ];
  const shell = { place: "claude" } as const;
  if (!prompt) return { lines: welcome, shell };
  return {
    lines: [...welcome, { kind: "input", place: "claude", text: prompt }],
    shell,
    play: answer(context),
  };
}

const answer = ({ now, random }: CommandContext) => ({
  name: "claude",
  steps: think(error(`● ${sessionLimit(now)}`), random),
});

/** Claude Code の入力欄に送った文への返事。シェルのコマンドも、`/` のコマンドも、同じように弾く */
export function chat(input: string, context: CommandContext): Result {
  const message = input.trim();
  if (!message) return { lines: [] };
  if (EXITS.includes(message))
    return { lines: [], shell: { place: "container" } };
  return { lines: [], play: answer(context) };
}
