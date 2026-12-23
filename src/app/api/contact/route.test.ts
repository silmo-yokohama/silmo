// 仕様: SCR-contact, OVW-promises
// 設計: ARC-api, ARC-guards
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { POST } from "./route";

const { checkBotId } = vi.hoisted(() => ({ checkBotId: vi.fn() }));
vi.mock("botid/server", () => ({ checkBotId }));

const VALID = {
  name: "見本 太郎",
  email: "taro@example.com",
  subject: "general",
  message: "見本の問い合わせです。",
  memo: "",
};
const cms = vi.fn<typeof fetch>();
const send = (body: unknown) =>
  POST(
    new Request("https://example.com/api/contact", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

beforeEach(() => {
  checkBotId.mockResolvedValue({ isBot: false });
  cms.mockResolvedValue(Response.json({ id: "a" }, { status: 201 }));
  vi.stubGlobal("fetch", cms);
  vi.stubEnv("MICROCMS_SERVICE_DOMAIN", "example");
  vi.stubEnv("MICROCMS_API_KEY", "dummy");
  vi.stubEnv("VERCEL_ENV", "production");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  cms.mockReset();
  checkBotId.mockReset();
});

test("本番では microCMS に残す", async () => {
  const response = await send(VALID);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ stored: true });
  expect(cms).toHaveBeenCalledTimes(1);
  // 有料の判定に切り替わらないように、無料の段階を名指ししている
  expect(checkBotId).toHaveBeenCalledWith({
    advancedOptions: { checkLevel: "basic" },
  });
});

test("対応状況は「未対応」で残す。フォームから送られた対応状況や、知らない項目は捨てる", async () => {
  await send({ ...VALID, status: ["対応済み"], handled_at: "2026-12-23" });
  expect(JSON.parse(String(cms.mock.calls[0]?.[1]?.body))).toEqual({
    name: "見本 太郎",
    email: "taro@example.com",
    subject: ["general"],
    message: "見本の問い合わせです。",
    status: ["未対応"],
  });
});

test("プレビューでは、同じように確かめてから、残さずに返す", async () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  expect(await (await send(VALID)).json()).toEqual({ stored: false });
  expect((await send({ ...VALID, email: "" })).status).toBe(400);
  expect(cms).not.toHaveBeenCalled();
});

test.each([
  ["ボットと判定した", VALID, true, 403],
  ["隠し項目に入っている", { ...VALID, memo: "x" }, false, 403],
  [
    "日本語が入っていない",
    { ...VALID, message: "We offer SEO services." },
    false,
    422,
  ],
  ["項目が足りない", { name: "見本" }, false, 400],
  ["JSON ではない", "name=x", false, 400],
])("%s ものは、残さずに断る", async (_, body, isBot, status) => {
  checkBotId.mockResolvedValue({ isBot });
  expect((await send(body)).status).toBe(status);
  expect(cms).not.toHaveBeenCalled();
});

test("入力の直しは、項目ごとの理由を返す", async () => {
  const { errors } = await (await send({ ...VALID, message: "短い" })).json();
  expect(Object.keys(errors)).toEqual(["message"]);
});

test("ボットの判定か microCMS が失敗したら500を返し、中身を記録に残さない", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  checkBotId.mockRejectedValueOnce(new Error("unavailable"));
  expect((await send(VALID)).status).toBe(500);
  // 判定のサービスがエラーを返したとき、部品は投げずに、判定のない結果を返す
  checkBotId.mockResolvedValueOnce({ isHuman: true, isBot: undefined });
  expect((await send(VALID)).status).toBe(500);
  expect(cms).not.toHaveBeenCalled();

  cms.mockResolvedValue(
    Response.json({ message: `${VALID.email} が違う` }, { status: 400 }),
  );
  expect((await send(VALID)).status).toBe(500);
  cms.mockRejectedValue(new TypeError(`${VALID.message} を送れない`));
  expect((await send(VALID)).status).toBe(500);

  // 失敗したことは分かるように、番号だけは残す
  expect(JSON.stringify(log.mock.calls)).toContain("400");
  expect(JSON.stringify(log.mock.calls)).not.toMatch(/taro|見本/);
});
