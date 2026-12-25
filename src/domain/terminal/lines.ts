// 仕様: SCR-terminal, SCR-learning, SCR-play, SCR-settings
// 設計: ARC-layers
import type { GraphRow } from "../career-graph";
import { FILES, type Language, type SiteFile } from "../files";
import type { Profile } from "../profile";
import type { Project } from "../project";
import type { Work } from "../work";
import type { YearMonth } from "../year-month";

export type Tone = "muted" | "error" | "ok" | "strong";

/** 打つ相手。経歴の入ったコンテナの中のシェルか、`exit` で出た外のシェルか、`claude` の入力欄か */
export type Place = "container" | "host" | "claude";

/** いるシェルと、コンテナが動いているか */
export type Shell = { place: Place; up: boolean };

/** コマンドの返事に使う業務経歴 */
export type WorkItem = Pick<Work, "id" | "title" | "role" | "period">;

/** ターミナルに出す1行。`source` はファイル1つ分を、`graph` はコミットログの全部を、まとめて出す */
export type OutputLine =
  | { kind: "input"; place: Place; text: string }
  | { kind: "text"; text: string; tone?: Tone }
  | { kind: "header"; label: string; text: string; note: string }
  /** 押すと `command` を打ったのと同じになる行。`narrow` は、`label` が番号だけのとき */
  | {
      kind: "row";
      label: string;
      text: string;
      command: string;
      note?: string;
      narrow?: boolean;
    }
  | { kind: "source"; source: string; language: Language }
  | { kind: "graph"; rows: readonly GraphRow<WorkItem>[] }
  | { kind: "logo" }
  /** `sl` で走る機関車 */
  | { kind: "train" }
  /** `claude` の起動画面 */
  | { kind: "claude" };

/** 流しながら見せる出力の1こま。`after` ミリ秒待ってから、打ちかけの文字か、考え中の言葉か、行を出す */
export type Step = { after: number } & (
  | { typing: string }
  | { thinking: string }
  | { line: OutputLine }
);

/** ビルドしたときの実際の値 */
export type BuildInfo = {
  /** サイトの版 */
  version: string;
  branch: string;
  commit: string;
  /** 最後にデプロイした日時。ISO 8601 */
  deployedAt: string;
};

/** コマンドの返事に使う、サイトの中身 */
export type TerminalData = {
  files: readonly SiteFile[];
  works: readonly WorkItem[];
  projects: readonly Pick<
    Project,
    "id" | "name" | "status" | "period" | "stack"
  >[];
  profile: Pick<Profile, "handle" | "title" | "motd">;
  /** 業務経歴の期間から数えた、経験の月数 */
  careerMonths: number;
  /** 働き始めた月。業務経歴のいちばん古い月 */
  careerStart: YearMonth;
  /** フリーランスになった年から数えた年数 */
  freelanceYears: number;
  /** 住所のないファイルのうち、サイトの中身を入れて作るものの中身 */
  sources: Readonly<Record<string, string>>;
  build: BuildInfo;
  /** 今いるブランチ。ブランチ遊びをしていなければ、ビルドしたときの実際のブランチ */
  branch: string;
};

export const text = (value: string, tone?: Tone): OutputLine => ({
  kind: "text",
  text: value,
  ...(tone && { tone }),
});

export const muted = (value: string) => text(value, "muted");
export const error = (value: string) => text(value, "error");
export const ok = (value: string) => text(value, "ok");

export const row = (
  label: string,
  value: string,
  command: string,
  extra: { note?: string; narrow?: boolean } = {},
): OutputLine => ({ kind: "row", label, text: value, command, ...extra });

/** 打ち間違いへの「もしかして」。押すと、直したものを打つ */
export function suggestion(words: readonly string[]): OutputLine {
  const command = words.join(" ");
  return row("もしかして", command, command);
}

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
    { after: enterWait, line: { kind: "input", place, text: command } },
  ];
}

/** vim の終わり方。エディタの中でなくても受ける */
export const EDITOR_EXITS = [":q", ":q!", ":wq"] as const;

/** 文字で描いた猫のきなこ。横に添える文は、上の行から順に渡す */
export const kinako = (...beside: string[]): string =>
  [" /\\_/\\", "( o.o )", " > ^ <"]
    .map((line, i) => line + (beside[i] ?? ""))
    .join("\n");

/** 文字で描いた SilMo。コンテナに入ったときに出す */
export const LOGO = [
  " ____  _ _ __  __",
  "/ ___|(_) |  \\/  | ___",
  "\\___ \\| | | |\\/| |/ _ \\",
  " ___) | | | |  | | (_) |",
  "|____/|_|_|_|  |_|\\___/",
].join("\n");

/** コンテナの中でいる場所 */
export const WORKING_FOLDER = "/home/silmo/yokohama";

/** 経歴の入ったコンテナの名前。プロンプト、`uname`、`docker ps`、docker-compose.yaml に出す */
export const CONTAINER_NAME = "silmo";

export const ENTER_COMMAND = `docker compose exec ${CONTAINER_NAME} sh`;
export const UP_COMMAND = "docker compose up -d";
export const DOWN_COMMAND = "docker compose down";
export const PS_COMMAND = "docker ps";
/** 外のシェルで使える `docker` のコマンド。候補と、受けないコマンドへの返事を、ここから作る */
export const HOST_COMMANDS = [
  ENTER_COMMAND,
  UP_COMMAND,
  DOWN_COMMAND,
  PS_COMMAND,
] as const;

/** `help` に出すコマンド。この並びが、`help` と候補の並びになる */
export const COMMANDS: readonly {
  name: string;
  summary: string;
  /** 打つ行の下の候補に添える、短い説明。なければ `summary` */
  note?: string;
  /** `help` で押したときに打つもの。なければ名前だけを打つ */
  example?: string;
}[] = [
  { name: "help", summary: "コマンドの一覧" },
  { name: "whoami", summary: "自己紹介を開く" },
  {
    name: "works",
    summary: "業務経歴の一覧。works {id} で1件を開く",
    note: "業務経歴の一覧",
  },
  {
    name: "projects",
    summary: "個人開発の一覧。projects {id} で1件を開く",
    note: "個人開発の一覧",
  },
  { name: "skills", summary: "スキルを開く" },
  { name: "learning", summary: "学習の記録を開く" },
  { name: "contact", summary: "お問い合わせを開く" },
  { name: "settings", summary: "配色や文字の大きさを変える" },
  { name: "ls", summary: "ファイルの一覧" },
  {
    name: "code",
    summary: "code {ファイル} で、タブに開く",
    note: "ファイルをタブで開く",
    example: `code ${FILES.readme}`,
  },
  {
    name: "cat",
    summary: "cat {ファイル} で、ここに中身を出す",
    note: "ファイルの中身をここに出す",
    example: `cat ${FILES.skills}`,
  },
  { name: "git log", summary: "業務経歴を、コミットログのように出す" },
  {
    name: "git branch",
    summary: "ブランチの一覧。git checkout {ブランチ} で切り替える",
    note: "ブランチの一覧",
  },
  { name: "history", summary: "打ったコマンドの一覧" },
  { name: "clear", summary: "画面をきれいにする" },
  { name: "exit", summary: "コンテナの外に出る" },
];

/** 打つと、決まったファイルを開くだけのコマンドと、その開き先 */
export const FILE_COMMANDS: ReadonlyMap<string, string> = new Map([
  ["skills", FILES.skills],
  ["learning", FILES.learning],
  ["contact", FILES.contact],
  ["mail", FILES.contact],
  ["settings", FILES.settings],
]);

/** 開くファイルが今のサイトにないコマンドか。`help` にも候補にも出さず、打っても、ないコマンドとして返す */
export const isHiddenCommand = (
  name: string,
  { files }: Pick<TerminalData, "files">,
): boolean => {
  const opens = FILE_COMMANDS.get(name);
  return opens !== undefined && !files.some(({ file }) => file === opens);
};

/** `docker compose` が動かすもの。docker-compose.yaml の名前と合う */
const RESOURCES = {
  network: `Network ${CONTAINER_NAME}_default`,
  volume: `Volume  ${CONTAINER_NAME}_career`,
  container: `Container ${CONTAINER_NAME}`,
};

/** `docker compose` で、1つを動かし終わったときの行 */
export const resourceLine = (
  resource: keyof typeof RESOURCES,
  state: string,
): OutputLine => ok(` ✔ ${RESOURCES[resource].padEnd(23)} ${state}`);

/** コンテナが立ち上がるときの行 */
export const upLines = (): OutputLine[] => [
  muted("[+] Running 3/3"),
  resourceLine("network", "Created"),
  resourceLine("volume", "Created"),
  resourceLine("container", "Started"),
];
