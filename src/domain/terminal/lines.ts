// 仕様: SCR-terminal
import type { GraphRow } from '../career-graph';
import type { Language, SiteFile } from '../files';
import type { ProjectStatus } from '../project';
import type { Origin } from '../work';
import type { Period } from '../year-month';

export type Tone = 'muted' | 'error' | 'ok' | 'strong';

/** 打つ相手。経歴の入ったコンテナの中のシェルか、`exit` で出た外のシェルか、`claude` の入力欄か */
export type Place = 'container' | 'host' | 'claude';

/** コマンドの返事に使う業務経歴 */
export type WorkItem = {
  id: string;
  origin: Origin;
  title: string;
  role: string;
  period: Period;
};

/** ターミナルに出す1行（`source` はファイル1つ分、`graph` はコミットログ全部） */
export type OutputLine =
  | { kind: 'input'; place: Place; text: string }
  | { kind: 'text'; text: string; tone?: Tone }
  | { kind: 'header'; label: string; text: string; note?: string }
  /** 押すと `command` を打ったのと同じになる行 */
  | { kind: 'row'; label: string; text: string; note?: string; command: string; narrow?: boolean }
  | { kind: 'source'; source: string; language: Language }
  | { kind: 'graph'; rows: readonly GraphRow<WorkItem>[] }
  | { kind: 'train' }
  | { kind: 'logo' }
  /** `claude` の起動画面 */
  | { kind: 'claude' };

/** ビルドしたときの実際の値 */
export type BuildInfo = {
  /** サイトの版 */
  version: string;
  framework: string;
  branch: string;
  commit: string;
  /** 最後にデプロイした日時。`2026-12-22T08:36:22.000Z` の形 */
  deployedAt: string;
};

/** コマンドの返事に使う、サイトの中身 */
export type TerminalData = {
  files: readonly SiteFile[];
  works: readonly WorkItem[];
  projects: readonly {
    id: string;
    name: string;
    status?: ProjectStatus;
    period?: Period;
    stack: readonly string[];
  }[];
  profile: { handle: string; title: string };
  /** 業務経歴の期間から数えた、経験の年数 */
  years: number;
  /** フリーランスになってからの年数 */
  freelanceYears: number;
  build: BuildInfo;
  /** いまのブランチ。ブランチ遊びをしていなければ、ビルドしたときの実際のブランチ */
  branch: string;
};

export type Shell = { place: Place; up: boolean };

/** 流しながら見せる出力の1こま。`after` ミリ秒待ってから、打ちかけの文字か、考え中の言葉か、行を出す */
export type Step = { after: number } & (
  | { typing: string }
  | { thinking: string }
  | { line: OutputLine }
);

export type Result = {
  lines: OutputLine[];
  /** タブで開くファイル */
  open?: string;
  /** 中身をターミナルに出すファイル */
  cat?: string;
  clear?: true;
  shell?: Partial<Shell>;
  /** 切り替えるブランチ */
  branch?: string;
  /** 流すジョークスクリプトか、`claude` の返事 */
  play?: { name: string; steps: Step[] };
};

export type CommandContext = {
  data: TerminalData;
  shell: Shell;
  history: readonly string[];
  now: Date;
  /** ひとこと。打つたびに1つ選ばれている */
  motd: string;
  /** 0以上1未満の乱数 */
  random: () => number;
};

export const text = (value: string, tone?: Tone): OutputLine => ({
  kind: 'text',
  text: value,
  tone,
});
export const muted = (value: string) => text(value, 'muted');
export const error = (value: string) => text(value, 'error');
export const ok = (value: string) => text(value, 'ok');

/** 1文字ずつ打って見せ、最後に打った行として残す。間はどれもミリ秒 */
export function typingSteps(
  command: string,
  {
    place,
    wait,
    interval,
    enterWait,
  }: { place: Place; wait: number; interval: number; enterWait: number },
): Step[] {
  return [
    ...Array.from(command, (_, i) => ({
      after: i === 0 ? wait : interval,
      typing: command.slice(0, i + 1),
    })),
    { after: enterWait, line: { kind: 'input', place, text: command } },
  ];
}

export const row = (
  label: string,
  value: string,
  command: string,
  extra: { note?: string; narrow?: boolean } = {},
): OutputLine => ({ kind: 'row', label, text: value, command, ...extra });

/** 文字で描いた猫のきなこ。横に添える文は、`beside` に上の行から並べる */
export const kinako = (...beside: string[]): string =>
  [' /\\_/\\', '( o.o )', ' > ^ <'].map((line, i) => line + (beside[i] ?? '')).join('\n');

/** 文字で描いた SilMo。コンテナに入ったときと、共有用の画像に出す */
export const LOGO = [
  ' ____  _ _ __  __',
  '/ ___|(_) |  \\/  | ___',
  '\\___ \\| | | |\\/| |/ _ \\',
  ' ___) | | | |  | | (_) |',
  '|____/|_|_|_|  |_|\\___/',
].join('\n');

export const ENTER_COMMAND = 'docker compose exec silmo sh';
export const UP_COMMAND = 'docker compose up -d';

/** `help` に出すコマンド。並びがそのまま `help` と候補の並びになる */
export const COMMANDS = [
  { name: 'help', summary: 'コマンドの一覧' },
  { name: 'whoami', summary: '自己紹介を開く' },
  { name: 'works', summary: '業務経歴の一覧。works {id} で1件を開く' },
  { name: 'projects', summary: '個人開発の一覧。projects {id} で1件を開く' },
  { name: 'skills', summary: 'スキルを開く' },
  { name: 'learning', summary: '学習の記録を開く' },
  { name: 'contact', summary: 'お問い合わせを開く' },
  { name: 'settings', summary: '配色や文字の大きさを変える' },
  { name: 'ls', summary: 'ファイルの一覧' },
  { name: 'code', summary: 'code {ファイル} で、タブに開く', example: 'code README.md' },
  { name: 'cat', summary: 'cat {ファイル} で、ここに中身を出す', example: 'cat skills.yml' },
  { name: 'git log', summary: '業務経歴を、コミットログのように出す' },
  { name: 'git branch', summary: 'ブランチの一覧。git checkout {ブランチ} で切り替える' },
  { name: 'history', summary: '打ったコマンドの一覧' },
  { name: 'clear', summary: '画面をきれいにする' },
  { name: 'exit', summary: 'コンテナの外に出る' },
] as const satisfies readonly { name: string; summary: string; example?: string }[];

/** コンテナが立ち上がるときの行 */
export const upLines = (): OutputLine[] => [
  text('[+] Running 3/3', 'muted'),
  text(' ✔ Network silmo_default   Created', 'ok'),
  text(' ✔ Volume  silmo_career    Created', 'ok'),
  text(' ✔ Container silmo         Started', 'ok'),
];

export type Greeting = { years: number; motd: string };

/** コンテナの中に入ったときのあいさつ */
export const welcome = ({ years, motd }: Greeting): OutputLine[] => [
  { kind: 'logo' },
  text(`Webのフロントを${years}年。いまはテックリード。`),
  text(motd, 'ok'),
  text('Welcome. help でコマンド一覧。下の候補やファイルを押しても動きます。', 'muted'),
];
