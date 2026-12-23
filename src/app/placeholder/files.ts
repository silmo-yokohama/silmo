// 仕様: SCR-common, SCR-terminal
import { listFiles } from "@/domain/files";
import type { TerminalData } from "@/domain/terminal/lines";

/** 架空の業務経歴。`cat` の返事を手元で確かめられるように、ID は src/data/samples.ts と同じにする */
const WORKS: TerminalData["works"] = [
  {
    id: "ec-renewal",
    title: "見本の業務経歴1",
    role: "フロントエンドリード",
    period: { start: "2024-04", end: "2025-03" },
  },
  {
    id: "help-desk",
    title: "見本の業務経歴2",
    role: "相談係",
    period: { start: "2022-09", end: "2023-08" },
  },
];

const PROJECTS: TerminalData["projects"] = [
  {
    id: "app",
    name: "見本の個人開発1",
    status: "active",
    period: { start: "2026-01", end: undefined },
    stack: ["Next.js", "Go"],
  },
  {
    id: "timer",
    name: "見本の個人開発2",
    status: "paused",
    period: { start: "2025-06", end: undefined },
    stack: ["TypeScript"],
  },
];

/** 全部のファイルと、ターミナルの返事に使う中身。どれも架空で、T5 で本物のデータに替える */
export const SITE = {
  files: listFiles(WORKS, PROJECTS),
  works: WORKS,
  projects: PROJECTS,
  profile: {
    handle: "handle",
    title: "エンジニア",
    motd: ["見本のひとことです。", "見本のひとことの2つ目です。"],
  },
};

export const { files: FILES } = SITE;
