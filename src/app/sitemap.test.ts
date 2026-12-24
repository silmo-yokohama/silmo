// 仕様: SCR-common, SCR-learning
// 設計: ARC-pages
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { emptyLearning } from "@/data/fixture";

import sitemap from "./sitemap";

beforeEach(() => {
  vi.stubEnv("USE_SAMPLE_CONTENT", "1");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const listUrls = async () => (await sitemap()).map(({ url }) => url);

test("住所のある全部のファイルだけを、silmo.jp の住所で1つずつ並べる", async () => {
  expect((await listUrls()).toSorted()).toEqual(
    [
      "https://silmo.jp/",
      "https://silmo.jp/agents",
      "https://silmo.jp/contact",
      "https://silmo.jp/learning",
      "https://silmo.jp/privacy",
      "https://silmo.jp/projects",
      "https://silmo.jp/projects/app",
      "https://silmo.jp/projects/timer",
      "https://silmo.jp/skills.yml",
      "https://silmo.jp/terms",
      "https://silmo.jp/works",
      "https://silmo.jp/works/booking-api",
      "https://silmo.jp/works/ec-renewal",
      "https://silmo.jp/works/help-desk",
    ].toSorted(),
  );
});

test("学習の記録が1件もなければ、その住所だけを載せない", async () => {
  const all = await listUrls();
  emptyLearning();
  expect(await listUrls()).toEqual(
    all.filter((url) => url !== "https://silmo.jp/learning"),
  );
});
