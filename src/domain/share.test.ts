// 仕様: SCR-common, SCR-work, SCR-project, OVW-promises
import { describe, expect, test } from "vitest";

import type { Project } from "./project";
import { profileCard, projectCard, titleSize, workCard } from "./share";
import type { Work } from "./work";

const work: Work = {
  id: "a",
  title: "題",
  period: { start: "2024-04", end: undefined },
  role: "開発",
  summary: "要約",
  stack: { frontend: ["React"], backend: ["Go"], infra: ["AWS"], tools: [] },
  client: undefined,
  industry: undefined,
  contract: undefined,
  phases: [],
  teamSize: undefined,
  story: { problem: undefined, action: undefined, result: undefined },
  aside: undefined,
};
const project: Project = {
  id: "b",
  name: "名前",
  status: "paused",
  period: { start: "2025-06", end: undefined },
  summary: "要約",
  stack: ["TypeScript"],
  purpose: "学習",
  links: { repo: undefined, site: undefined },
  why: undefined,
};

describe("画像に描く中身", () => {
  test("業務経歴は、題、期間、役割、使った技術", () => {
    expect(workCard(work)).toEqual({
      file: "works/a.md",
      heading: { kind: "title", text: "題" },
      facts: [
        { name: "period", value: "2024-04 → 現在" },
        { name: "role", value: "開発" },
        { name: "stack", value: "React、Go、AWS" },
      ],
    });
  });

  test("個人開発は、名前、期間、目的、使った技術。止めているものに「現在」と描かない", () => {
    expect(projectCard(project)).toEqual({
      file: "projects/b.md",
      heading: { kind: "title", text: "名前" },
      facts: [
        { name: "period", value: "2025-06" },
        { name: "purpose", value: "学習" },
        { name: "stack", value: "TypeScript" },
      ],
    });
  });

  test("ほかのページは、ロゴと氏名と肩書き", () => {
    const card = profileCard({ fullName: "見本 太郎", title: "エンジニア" });
    expect(card.file).toBe("README.md");
    expect(card.heading.kind).toBe("art");
    expect(card.facts).toEqual([
      { name: "name", value: "見本 太郎" },
      { name: "title", value: "エンジニア" },
    ]);
  });

  test("社名は描かない", () => {
    const card = workCard({ ...work, client: "見本商事" });
    expect(JSON.stringify(card)).not.toContain("見本商事");
  });
});

test("使った技術は、画面と同じ並びで5つまで描く", () => {
  const stack = {
    tools: ["7"],
    infra: ["6"],
    backend: ["4", "5"],
    frontend: ["1", "2", "3"],
  };
  expect(workCard({ ...work, stack }).facts).toContainEqual({
    name: "stack",
    value: "1、2、3、4、5",
  });
  expect(
    projectCard({ ...project, stack: ["1", "2", "3", "4", "5", "6"] }).facts,
  ).toContainEqual({ name: "stack", value: "1、2、3、4、5" });
});

test.each(["🚀", "✌️", "🇯🇵", "👍🏽", "👨‍👩‍👧", "🏴󠁧󠁢󠁥󠁮󠁧󠁿"])(
  "絵文字の %s は、題と項目のどちらからも外す",
  (emoji) => {
    const card = workCard({
      ...work,
      title: `題${emoji}1`,
      role: `開発${emoji}`,
    });
    expect(card.heading.text).toBe("題1");
    expect(card.facts).toContainEqual({ name: "role", value: "開発" });
  },
);

test("囲んだ数字の絵文字は、数字だけを残す", () => {
  expect(workCard({ ...work, title: "題1️⃣" }).heading.text).toBe("題1");
});

test("絵文字にもなる記号の ☎ と ↔ は外し、© ® ™ は残す", () => {
  const card = workCard({ ...work, title: "題☎↔©®™" });
  expect(card.heading.text).toBe("題©®™");
});

test("絵文字を外して中身がなくなった項目は、行ごと出さない", () => {
  const names = workCard({ ...work, role: "🚀" }).facts.map(({ name }) => name);
  expect(names).toEqual(["period", "stack"]);
});

describe("題の文字の大きさ", () => {
  const WIDTH = 1040;
  /** 日本語の題が何行になるか */
  const lines = (length: number) =>
    Math.ceil(
      length / Math.floor(WIDTH / titleSize("あ".repeat(length), WIDTH)),
    );

  test.each([
    [1, 1],
    [15, 1],
    [16, 1],
    [21, 1],
    [22, 2],
    [36, 2],
    [41, 2],
    [63, 3],
  ])("%i文字の題は、%i行に収める", (length, expected) => {
    expect(lines(length)).toBe(expected);
  });

  test("英数字は幅が狭いので、文字の数が多くても、1行に入るなら1行にする", () => {
    const title = "見本システムのLaravelからGoへの移行";
    expect(title).toHaveLength(22);
    // 全角13文字と、幅がだいたい全角の0.6の英字9文字
    expect(titleSize(title, WIDTH) * (13 + 9 * 0.6)).toBeLessThanOrEqual(WIDTH);
  });

  test("短い題も、決めた大きさより大きくしない", () => {
    expect(titleSize("あ", WIDTH)).toBe(titleSize("あ".repeat(10), WIDTH));
  });
});
