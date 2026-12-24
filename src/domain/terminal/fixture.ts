// 仕様: SCR-terminal, SCR-learning, SCR-play
import { listFiles } from "../files";
import { type CommandContext, runCommand } from "./commands";
import { toTerminalData } from "./data";
import type { OutputLine, TerminalData } from "./lines";

const works: TerminalData["works"] = [
  {
    id: "ec-renewal",
    title: "ECの刷新",
    role: "リード",
    period: { start: "2024-04", end: undefined },
  },
  {
    id: "old-tool",
    title: "古い道具",
    role: "開発",
    period: { start: "2020-01", end: "2020-12" },
  },
];

const projects: TerminalData["projects"] = [
  {
    id: "app",
    name: "アプリ",
    status: "active",
    period: { start: "2026-12", end: undefined },
    stack: ["Next.js", "Go"],
  },
];

/** テストに使う、架空のサイトの中身。経験は、2026年12月までで45か月 */
export const DATA = toTerminalData(
  {
    files: listFiles(works, projects, true),
    works,
    projects,
    profile: {
      handle: "handle",
      title: "エンジニア",
      motd: ["ひとこと"],
      freelanceSince: 2021,
      location: "横浜",
    },
    build: {
      version: "2.0.0",
      // 本番の外では、実際のブランチは main ではない
      branch: "feat/a",
      commit: "abc1234",
      deployedAt: "2026-12-20T00:00:00.000Z",
    },
  },
  "2026-12",
);

/** 学習の記録が1件もないときの、サイトの中身 */
export const WITHOUT_LEARNING: TerminalData = {
  ...DATA,
  files: listFiles(works, projects, false),
};

/** コンテナの中で打つ。乱数はいつも同じなので、返事も変わらない */
export const run = (input: string, extra: Partial<CommandContext> = {}) =>
  runCommand(input, {
    data: DATA,
    shell: { place: "container", up: true },
    history: [],
    now: new Date("2026-12-22T01:05:00.000Z"),
    motd: "ひとこと",
    random: () => 0.5,
    ...extra,
  });

export const HOST = { place: "host", up: true } as const;

/** 出た行の文を、改行でつないだもの */
export const words = (lines: readonly OutputLine[]) =>
  lines.map((line) => ("text" in line ? line.text : "")).join("\n");

/** 押せる行が打つコマンド */
export const commands = (lines: readonly OutputLine[]) =>
  lines.flatMap((line) => (line.kind === "row" ? [line.command] : []));
