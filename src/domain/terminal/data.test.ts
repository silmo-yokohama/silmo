// 仕様: SCR-terminal, SCR-play
import { expect, test } from "vitest";

import type { Work } from "../work";
import { toTerminalData } from "./data";
import { DATA, run, words } from "./fixture";

test("経験の月数は、業務経歴の期間から数える", () => {
  // 2024-04〜2026-12 の33か月と、2020年の12か月
  expect(DATA.careerMonths).toBe(45);
});

test("フリーランスの年数は、フリーランスになった年から数える", () => {
  expect(DATA.freelanceYears).toBe(5);
});

test("遊びのファイルの中身に、サイトの版と、経験年数と、スキルを入れる", () => {
  expect(DATA.sources["compose.yaml"]).toContain("image: silmo:2.0.0");
  expect(JSON.parse(DATA.sources["package.json"]!)).toMatchObject({
    version: "3.0.0",
    dependencies: { "next.js": "^5.0.0" },
  });
});

test("会社員として働き始めた年は、業務経歴のいちばん古い月から出す", () => {
  expect(DATA.sources["Dockerfile"]).toContain("FROM kaisha:2020 AS");
  expect(DATA.sources[".gitignore"]).toContain("src/2020/");
  expect(words(run("git blame").lines)).toContain("SilMo 2020-01-01)");
});

test("コマンドの返事に使わない項目は、ブラウザに送らない", () => {
  const work: Pick<Work, "id" | "title" | "role" | "period"> & {
    client: string;
  } = {
    id: "a",
    title: "題",
    role: "役割",
    period: { start: "2024-04", end: undefined },
    client: "見本商事",
  };
  const data = toTerminalData(
    {
      ...DATA,
      works: [work],
      profile: { ...DATA.profile, freelanceSince: 2021, skills: [] },
    },
    "2026-12",
  );
  expect(Object.keys(data.works[0]!)).toEqual([
    "id",
    "title",
    "role",
    "period",
  ]);
});
