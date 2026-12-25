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

test("遊びのファイルの中身に、サイトの版と、経験年数と、拠点と肩書きを入れる", () => {
  expect(DATA.sources["docker-compose.yaml"]).toContain("image: silmo:2.0.0");
  expect(JSON.parse(DATA.sources["package.json"]!)).toMatchObject({
    version: "3.0.0",
    description: "横浜のエンジニア",
  });
});

test("git blame に出す、働き始めた年は、業務経歴のいちばん古い月から出す", () => {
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
      profile: { ...DATA.profile, freelanceSince: 2021, location: "横浜" },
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
