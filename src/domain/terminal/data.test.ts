// 仕様: SCR-terminal
import { expect, test } from "vitest";

import type { Work } from "../work";
import { toTerminalData } from "./data";
import { DATA } from "./fixture";

test("経験の月数は、業務経歴の期間から数える", () => {
  // 2024-04〜2026-12 の33か月と、2020年の12か月
  expect(DATA.careerMonths).toBe(45);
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
  const data = toTerminalData({ ...DATA, works: [work] }, "2026-12");
  expect(Object.keys(data.works[0]!)).toEqual([
    "id",
    "title",
    "role",
    "period",
  ]);
});
