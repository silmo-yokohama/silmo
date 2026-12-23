// 仕様: SCR-terminal
// 設計: ARC-layers
import { FILES, type Language, type SiteFile } from "../files";
import type { Profile } from "../profile";
import type { Project } from "../project";
import type { Work } from "../work";

export type Tone = "muted" | "error" | "ok";

/** 打つ相手。経歴の入ったコンテナの中のシェルか、`exit` で出た外のシェルか */
export type Place = "container" | "host";

/** いるシェルと、コンテナが動いているか */
export type Shell = { place: Place; up: boolean };

/** ターミナルに出す1行。`source` だけは、ファイル1つ分をまとめて出す */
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
  | { kind: "logo" };

/** 流しながら見せる出力の1こま。`after` ミリ秒待ってから、打ちかけの文字か、行を出す */
export type Step = { after: number } & (
  | { typing: string }
  | { line: OutputLine }
);

/** ビルドしたときの実際の値 */
export type BuildInfo = {
  /** サイトの版 */
  version: string;
  commit: string;
  /** 最後にデプロイした日時。ISO 8601 */
  deployedAt: string;
};

/** コマンドの返事に使う、サイトの中身 */
export type TerminalData = {
  files: readonly SiteFile[];
  works: readonly Pick<Work, "id" | "title" | "role" | "period">[];
  projects: readonly Pick<
    Project,
    "id" | "name" | "status" | "period" | "stack"
  >[];
  profile: Pick<Profile, "handle" | "title" | "motd">;
  /** 業務経歴の期間から数えた、経験の月数 */
  careerMonths: number;
  build: BuildInfo;
};

export const text = (value: string, tone?: Tone): OutputLine => ({
  kind: "text",
  text: value,
  ...(tone && { tone }),
});

export const row = (
  label: string,
  value: string,
  command: string,
  extra: { note?: string; narrow?: boolean } = {},
): OutputLine => ({ kind: "row", label, text: value, command, ...extra });

/** 文字で描いた SilMo。コンテナに入ったときに出す */
export const LOGO = [
  " ____  _ _ __  __",
  "/ ___|(_) |  \\/  | ___",
  "\\___ \\| | | |\\/| |/ _ \\",
  " ___) | | | |  | | (_) |",
  "|____/|_|_|_|  |_|\\___/",
].join("\n");

export const ENTER_COMMAND = "docker compose exec silmo sh";
export const UP_COMMAND = "docker compose up -d";
export const DOWN_COMMAND = "docker compose down";

/** `help` に出すコマンド。この並びが、`help` と候補の並びになる */
export const COMMANDS: readonly {
  name: string;
  summary: string;
  /** `help` で押したときに打つもの。なければ名前だけを打つ */
  example?: string;
}[] = [
  { name: "help", summary: "コマンドの一覧" },
  { name: "whoami", summary: "自己紹介を開く" },
  { name: "works", summary: "業務経歴の一覧。works {id} で1件を開く" },
  { name: "projects", summary: "個人開発の一覧。projects {id} で1件を開く" },
  { name: "skills", summary: "スキルを開く" },
  { name: "learning", summary: "学習の記録を開く" },
  { name: "contact", summary: "お問い合わせを開く" },
  { name: "ls", summary: "ファイルの一覧" },
  {
    name: "code",
    summary: "code {ファイル} で、タブに開く",
    example: `code ${FILES.readme}`,
  },
  {
    name: "cat",
    summary: "cat {ファイル} で、ここに中身を出す",
    example: `cat ${FILES.skills}`,
  },
  { name: "history", summary: "打ったコマンドの一覧" },
  { name: "clear", summary: "画面をきれいにする" },
  { name: "exit", summary: "コンテナの外に出る" },
];

/** コンテナが立ち上がるときの行 */
export const upLines = (): OutputLine[] => [
  text("[+] Running 3/3", "muted"),
  text(" ✔ Network silmo_default   Created", "ok"),
  text(" ✔ Volume  silmo_career    Created", "ok"),
  text(" ✔ Container silmo         Started", "ok"),
];
