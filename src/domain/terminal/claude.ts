// 仕様: SCR-play
import { error, muted, text, type Result } from './lines';

/** プランが切れたか、支払いが遅れている人に、本物の Claude Code が出す文。1文字も変えない */
const REFUSAL =
  "Claude Code can't use your Claude subscription, usually because your plan has ended or a payment is past due · Pay or renew at https://claude.ai/settings/billing (if you just paid, try again shortly)";

/** `-p` に文を付けなかったときに、本物の Claude Code が出す文 */
const NO_PROMPT =
  'Error: Input must be provided either through stdin or as a prompt argument when using --print';

/** Claude Code を終わらせる文。候補に出すのは先頭の1つ */
const EXITS = ['/exit', '/quit', 'exit', 'quit', ':q', ':q!', ':wq'];
export const EXIT_CLAUDE = EXITS[0];

/** 入力欄の下に並べる候補。押すだけでも抜けられるように、スマホの幅で `/exit` が見える並びにする */
export const CLAUDE_BUTTONS: readonly string[] = [
  'div を真ん中に置いて',
  '/login',
  EXIT_CLAUDE,
  '二日酔いに効くコードを書いて',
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

/** `claude`。起動はするが、何を送っても弾かれる。本物の Claude にはつながない */
export function claude(args: readonly string[]): Result {
  const { prompt, once } = parse(args);
  if (once) return { lines: [error(prompt ? REFUSAL : NO_PROMPT)] };
  return {
    lines: [
      { kind: 'claude' },
      muted('本物の Claude にはつながっていません。打った文字は、どこにも送りません。'),
      ...(prompt ? [{ kind: 'input', place: 'claude', text: prompt } as const] : []),
      ...(prompt ? chat(prompt).lines : []),
    ],
    shell: { place: 'claude' },
  };
}

/** Claude Code の入力欄に送った文への返事。シェルのコマンドも、`/` のコマンドも弾く */
export function chat(input: string): Result {
  const message = input.trim();
  if (!message) return { lines: [] };
  if (EXITS.includes(message)) {
    return { lines: [text('お大事に。', 'muted')], shell: { place: 'container' } };
  }
  return { lines: [error(`● ${REFUSAL}`)] };
}
