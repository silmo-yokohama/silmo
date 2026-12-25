// 仕様: SCR-terminal, SCR-common, SCR-learning, SCR-agents, SCR-legal
// 設計: ARC-api, ARC-services
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { CHANGELOG } from "@/data/changelog";
import { emptyLearning } from "@/data/fixture";

import { dynamic, GET } from "./route";

beforeEach(() => {
  vi.stubEnv("USE_SAMPLE_CONTENT", "1");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const get = (file: string) =>
  GET(new Request("https://example.com/"), {
    params: Promise.resolve({ file: file.split("/") }),
  });

test.each([
  ["README.md", "# silmo\n"],
  ["docs/CONTACT.md", "---\nform:\n  name: "],
  ["works/README.md", "# works\n"],
  ["works/ec-renewal.md", "---\nid: ec-renewal\n"],
  ["projects/README.md", "# projects\n"],
  ["projects/app.md", "---\nid: app\n"],
  ["docs/skills.yml", "# experience と"],
  ["docs/learning.md", "# learning\n"],
  ["docs/PRIVACY.md", "# プライバシーポリシー\n"],
  ["docs/TERMS.md", "# 利用規約\n"],
  ["AGENTS.md", "# AGENTS.md\n"],
])("%s のソースを、文字として返す", async (file, start) => {
  const response = await get(file);
  expect(response.status).toBe(200);
  expect(response.headers.get("Content-Type")).toBe(
    "text/plain; charset=utf-8",
  );
  expect(await response.text()).toMatch(new RegExp(`^${start}`));
});

test("自己紹介には、更新履歴の全部の版と、日本時間の今月で数えた年数を出す", async () => {
  vi.useFakeTimers({ now: new Date("2027-12-31T15:00:00.000Z") });
  const source = await (await get("README.md")).text();
  // 見本のフリーランスになった年は2020年。日本では、もう2028年1月
  expect(source).toContain("- フリーランス: 8年\n");
  for (const { version } of CHANGELOG) {
    expect(source).toContain(`### v${version}（`);
  }
});

test("スキルの経験年数も、今月で数える", async () => {
  vi.useFakeTimers({ now: new Date("2027-04-15T00:00:00.000Z") });
  // 見本の Go は、2024年4月から2025年3月までと、2025年4月から進行中
  expect(await (await get("docs/skills.yml")).text()).toContain(
    "  - name: Go\n    level: 2\n    experience: 3年\n    last_used: 現在\n",
  );
});

test("ないファイルと、フォルダを抜けようとする名前は、404で断る", async () => {
  for (const file of [
    "nope.md",
    "works/nope.md",
    "projects/nope.md",
    "works/app.md",
    "../package.json",
    "works/../README.md",
    "constructor",
  ]) {
    expect((await get(file)).status, file).toBe(404);
  }
});

test("学習の記録が1件もなければ、404で断り、ほかのソースからも案内しない", async () => {
  emptyLearning();
  expect((await get("docs/learning.md")).status).toBe(404);
  for (const file of ["README.md", "AGENTS.md"]) {
    const response = await get(file);
    expect(response.status, file).toBe(200);
    expect(await response.text(), file).not.toContain("learning");
  }
});

test.each([
  "README.md",
  "works/README.md",
  "works/ec-renewal.md",
  "projects/README.md",
  "projects/app.md",
  "docs/skills.yml",
  "docs/learning.md",
  "AGENTS.md",
])(
  "microCMS から読めないときは、%s を404にせずに投げる。前の中身を出し続けるため",
  async (file) => {
    vi.stubEnv("USE_SAMPLE_CONTENT", "");
    vi.stubEnv("MICROCMS_SERVICE_DOMAIN", "example");
    vi.stubEnv("MICROCMS_API_KEY", "dummy");
    const fetchMock = vi.fn<typeof fetch>(async () =>
      Response.json({ message: "見本の失敗" }, { status: 400 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    await expect(get(file)).rejects.toThrow("見本の失敗");
    expect(fetchMock).toHaveBeenCalled();
  },
);

test("返したソースを控える。項目の欠けた中身が microCMS から届いても、前の中身を出し続けるため", () => {
  expect(dynamic).toBe("force-static");
});

test("検索には出さない", async () => {
  expect((await get("README.md")).headers.get("X-Robots-Tag")).toBe("noindex");
});
