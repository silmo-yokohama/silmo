// 仕様: SCR-common, SCR-readme, SCR-works, SCR-work, SCR-projects, SCR-project, SCR-skills, SCR-learning
import { readFileSync } from "node:fs";

import { describe, expect, test } from "vitest";

import type { Release } from "./changelog";
import {
  learningSource,
  projectSource,
  projectsSource,
  readmeContent,
  readmeSource,
  skillsSource,
  workSource,
  worksSource,
} from "./documents";
import type { Profile } from "./profile";
import type { Project } from "./project";
import type { Work } from "./work";

/** 仕様書にあるソース表示の見本。写すと片方だけ直されるので、仕様書から直接読む */
function sampleIn(spec: string): string {
  const path = new URL(`../../docs/specs/screens/${spec}`, import.meta.url);
  const samples = [
    ...readFileSync(path, "utf8").matchAll(
      /^```(?:markdown|yaml)\n([\s\S]*?)^```$/gm,
    ),
  ];
  expect(samples, `${spec} の見本は1つ`).toHaveLength(1);
  return samples[0]?.[1] ?? "";
}

const NOW = "2026-12";

/** 仕様書の見本と同じ中身 */
const WORK: Work = {
  id: "ec-renewal",
  title: "大規模ECサイトのフロント刷新",
  period: { start: "2024-04", end: "2025-03" },
  role: "フロントエンドリード",
  summary: "古い画面を作り直して、表示を速くした",
  stack: {
    frontend: ["Next.js", "TypeScript"],
    backend: ["Go"],
    infra: ["AWS"],
    tools: [],
  },
  client: undefined,
  industry: "EC",
  contract: "常駐",
  phases: ["基本設計", "詳細設計", "実装", "テスト"],
  teamSize: "8名",
  story: {
    problem: "表示が遅く、途中で離れる人が多かった",
    action: "画像の配信とデータの取り方を見直した",
    result: "表示がだいたい4割速くなった",
  },
  aside: "金曜の本番リリースは二度としない",
};

/** 任意の項目が1つもない業務経歴 */
const MINIMAL_WORK: Work = {
  id: "minimal",
  title: "題",
  period: { start: "2024-04", end: undefined },
  role: "開発",
  summary: "要約",
  stack: { frontend: [], backend: ["Go"], infra: [], tools: [] },
  client: undefined,
  industry: undefined,
  contract: undefined,
  phases: [],
  teamSize: undefined,
  story: { problem: undefined, action: undefined, result: undefined },
  aside: undefined,
};

const PROJECT: Project = {
  id: "app",
  name: "アプリ",
  status: "active",
  period: { start: "2026-01", end: undefined },
  summary: "買い物の一覧を、家族で分け合う",
  stack: ["Next.js", "Go"],
  purpose: "学習",
  links: { repo: "https://example.com/a", site: "https://example.com/" },
  why: "紙のメモをなくすため",
};

const PROFILE: Profile = {
  handle: "handle",
  fullName: "見本 太郎",
  title: "エンジニア",
  bio: "画面を作る仕事をしています。",
  aside: "猫が好きです。",
  location: "横浜",
  links: [{ label: "GitHub", url: "https://example.com/github" }],
  freelanceSince: 2020,
  motd: ["ひとこと"],
  hobbies: [
    { name: "野球", icon: "/images/hobbies/baseball.png", note: "見るほう" },
  ],
  skills: [
    { name: "Go", category: "backend", level: 2, comment: undefined },
    { name: "Next.js", category: "frontend", level: 5, comment: "好き" },
  ],
  learning: [
    {
      date: "2026-02-01",
      topic: "新しい本",
      kind: "本",
      note: undefined,
      link: undefined,
    },
  ],
};

const RELEASES: Release[] = [
  {
    version: "1.1.0",
    date: "2026-12-22",
    changes: [
      { kind: "feat", summary: "画面を足す" },
      { kind: "fix", summary: "直す" },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-02-06",
    changes: [{ kind: "init", summary: "作り始める" }],
  },
];

describe("業務経歴", () => {
  test("仕様書の見本と同じ文になる", () => {
    expect(workSource(WORK)).toBe(sampleIn("work.md"));
  });

  test("中身のない項目は、見出しごと出さない", () => {
    expect(workSource(MINIMAL_WORK)).toBe(
      [
        "---",
        "id: minimal",
        "period: { start: 2024-04 }",
        "role: 開発",
        "stack:",
        "  backend: [Go]",
        "---",
        "",
        "# 題",
        "",
        "要約",
        "",
      ].join("\n"),
    );
  });

  test("掲載の許可を得た社名は、期間の次に出す", () => {
    expect(workSource({ ...WORK, client: "見本商事" })).toContain(
      "period: { start: 2024-04, end: 2025-03 }\nclient: 見本商事\nindustry: EC\n",
    );
  });

  test("困りごと、したこと、結果のうち、あるものだけを出す", () => {
    const source = workSource({
      ...WORK,
      story: { ...WORK.story, result: undefined },
    });
    expect(source).toContain("- problem: ");
    expect(source).toContain("- action: ");
    expect(source).not.toContain("result");
  });

  test("使った技術は、フロントエンド、バックエンド、インフラ、ツールの順に出す", () => {
    const stack = {
      tools: ["Figma"],
      infra: ["AWS"],
      backend: ["Go"],
      frontend: ["React"],
    };
    expect(workSource({ ...WORK, stack })).toContain(
      "  frontend: [React]\n  backend: [Go]\n  infra: [AWS]\n  tools: [Figma]\n",
    );
  });

  test("改行のある文は、同じ項目の続きとして字下げする", () => {
    const story = { ...WORK.story, problem: "1行目\n2行目" };
    expect(workSource({ ...WORK, story })).toContain(
      "- problem: 1行目\n  2行目\n- action: ",
    );
  });

  test("一覧は、仕様書の見本と同じ文になる", () => {
    expect(worksSource([WORK])).toBe(sampleIn("works.md"));
  });

  test("一覧に1件もなければ、まだないことを1行で出す", () => {
    expect(worksSource([])).toBe("# works\n\nまだ登録がありません。\n");
  });
});

describe("個人開発", () => {
  test("仕様書の見本と同じ文になる", () => {
    expect(projectSource(PROJECT)).toBe(sampleIn("project.md"));
  });

  test("中身のない項目は、見出しごと出さない", () => {
    const source = projectSource({
      ...PROJECT,
      links: { repo: undefined, site: undefined },
      why: undefined,
    });
    expect(source).not.toMatch(/repo|site|why/);
    expect(source).toMatch(/家族で分け合う\n$/);
  });

  test("終わりの月があれば、期間に出す", () => {
    const period = { start: "2026-01", end: "2026-05" } as const;
    expect(projectSource({ ...PROJECT, period })).toContain(
      "period: { start: 2026-01, end: 2026-05 }\n",
    );
  });

  test("一覧は、仕様書の見本と同じ文になる", () => {
    expect(projectsSource([PROJECT])).toBe(sampleIn("projects.md"));
  });

  test("一覧に1件もなければ、まだないことを1行で出す", () => {
    expect(projectsSource([])).toBe("# projects\n\nまだ登録がありません。\n");
  });
});

test("スキルは、仕様書の見本と同じ文になる。業務で使っていないものは、経験の行を出さない", () => {
  const nextOnly = {
    ...WORK,
    stack: { ...WORK.stack, backend: [] },
  };
  expect(skillsSource(PROFILE.skills, [nextOnly], NOW)).toBe(
    sampleIn("skills.md"),
  );
});

describe("学習の記録", () => {
  const item = {
    date: "2026-02-01",
    topic: "新しい本",
    kind: "本",
    note: "1章だけ読んだ",
    link: "https://example.com/",
  };

  test("仕様書の見本と同じ文になる", () => {
    expect(learningSource([item])).toBe(sampleIn("learning.md"));
  });

  test("新しい順に並べ、メモとリンクは、あるときだけ出す", () => {
    const old = {
      ...item,
      date: "2026-01-01",
      topic: "古い本",
      note: undefined,
      link: undefined,
    };
    expect(learningSource([old, item])).toMatch(
      /## 2026-02-01 新しい本\n[\s\S]+\n\n## 2026-01-01 古い本\n\n- 種類: 本\n$/,
    );
  });
});

describe("自己紹介", () => {
  test("仕様書の見本と同じ文になる", () => {
    expect(readmeSource(PROFILE, [WORK], RELEASES, NOW)).toBe(
      sampleIn("readme-page.md"),
    );
  });

  test("学習の記録が1件もなければ、歩き方からその行だけを外す", () => {
    const source = readmeSource(
      { ...PROFILE, learning: [] },
      [WORK],
      RELEASES,
      NOW,
    );
    expect(source).toBe(
      sampleIn("readme-page.md").replace(/^.*learning.*\n/m, ""),
    );
    expect(source).not.toMatch(/learning|学習/);
  });

  test("業務経歴が1件もなければ、最近の仕事と経験年数の行を出さない", () => {
    const source = readmeSource(PROFILE, [], RELEASES, NOW);
    expect(source).not.toContain("最近の仕事");
    expect(source).not.toContain("開発経験");
  });

  test("一言と趣味がなければ、見出しごと出さない", () => {
    const source = readmeSource(
      { ...PROFILE, aside: undefined, hobbies: [] },
      [WORK],
      RELEASES,
      NOW,
    );
    expect(source).toContain("しています。\n\n- 開発経験: ");
    expect(source).not.toContain("趣味");
  });

  test("業務経歴は、新しい3件だけを出す", () => {
    const works = ["a", "b", "c", "d"].map((id) => ({ ...WORK, id }));
    expect(
      readmeContent(PROFILE, works, NOW).recentWorks.map(({ id }) => id),
    ).toEqual(["a", "b", "c"]);
  });

  test("使っている技術は、段階が4以上のものだけを出す", () => {
    const skills = [3, 4].map((level) => ({
      name: `段階${level}`,
      category: "ai" as const,
      level,
      comment: undefined,
    }));
    expect(
      readmeContent({ ...PROFILE, skills }, [], NOW).skills.flatMap((group) =>
        group.skills.map(({ name }) => name),
      ),
    ).toEqual(["段階4"]);
  });
});
