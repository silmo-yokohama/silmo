// 仕様: SCR-common, SCR-work
// 設計: ARC-pages
import { afterAll, beforeAll, expect, test, vi } from "vitest";

import { generateMetadata } from "../page";
import { GET } from "./route";

// 描く代わりに、渡された中身をそのまま返す
vi.mock("../../../share-image", () => ({
  shareImage: (card: unknown) => Response.json(card),
}));

beforeAll(() => vi.stubEnv("USE_SAMPLE_CONTENT", "1"));
afterAll(() => vi.unstubAllEnvs());

const open = (id: string) => ({ params: Promise.resolve({ id }) });
const get = (id: string) => GET(new Request("https://silmo.jp"), open(id));

test("業務経歴1件の画像を返す", async () => {
  const response = await get("ec-renewal");
  expect(await response.json()).toMatchObject({ file: "works/ec-renewal.md" });
});

test("ない ID なら、見つからないと返す", async () => {
  expect((await get("nothing")).status).toBe(404);
});

test("ページが、この画像の住所を知らせる", async () => {
  const metadata = await generateMetadata({
    ...open("ec-renewal"),
    searchParams: Promise.resolve({}),
  });
  expect(metadata.openGraph?.images).toMatchObject([
    { url: "/works/ec-renewal/share.png" },
  ]);
});
