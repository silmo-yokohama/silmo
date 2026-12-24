// 仕様: SCR-common
// 設計: ARC-pages
import { expect, test, vi } from "vitest";

import sitemap from "./sitemap";

test("住所のある全部のファイルだけを、silmo.jp の住所で1つずつ並べる", async () => {
  vi.stubEnv("USE_SAMPLE_CONTENT", "1");
  const urls = (await sitemap()).map(({ url }) => url);
  vi.unstubAllEnvs();

  expect(urls.toSorted()).toEqual(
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
