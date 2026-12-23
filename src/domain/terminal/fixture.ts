// 仕様: SCR-terminal
import { listFiles } from "../files";
import { toTerminalData } from "./data";
import type { TerminalData } from "./lines";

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
    files: listFiles(works, projects),
    works,
    projects,
    profile: { handle: "handle", title: "エンジニア", motd: ["ひとこと"] },
    build: {
      version: "2.0.0",
      commit: "abc1234",
      deployedAt: "2026-12-20T00:00:00.000Z",
    },
  },
  "2026-12",
);
