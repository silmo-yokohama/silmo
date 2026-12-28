// 仕様: SCR-contact
// 設計: ARC-guards
import { readFileSync } from "node:fs";

import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { TRAP_FIELD } from "@/domain/contact";

const { initBotId } = vi.hoisted(() => ({ initBotId: vi.fn() }));
vi.mock("botid/client/core", () => ({ initBotId }));

const VALUES = {
  name: "見本 太郎",
  email: "taro@example.com",
  subject: "general",
  message: "見本の問い合わせです。",
  [TRAP_FIELD]: "",
};
const KEPT = "入力した内容は、消さずに残しています。";
const fetchMock = vi.fn<typeof fetch>();
const removeScript = vi.fn();
let sendContact: typeof import("./send-contact").sendContact;

beforeEach(async () => {
  vi.stubGlobal("fetch", fetchMock);
  // 使い終わったものと、読み込みに失敗したものの、2つが残っている形
  const scripts = ["used", "failed"].map((name) => ({
    remove: () => removeScript(name),
  }));
  vi.stubGlobal("document", {
    querySelector: () => scripts[0],
    querySelectorAll: () => scripts,
  });
  // 判定の用意は1回だけなので、テストごとに読み込み直す
  vi.resetModules();
  ({ sendContact } = await import("./send-contact"));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  initBotId.mockReset();
  removeScript.mockReset();
  fetchMock.mockReset();
});

/** 待つ時間の上限を、好きなときに来させる */
function stubTimeout() {
  const timer = new AbortController();
  vi.spyOn(AbortSignal, "timeout").mockReturnValue(timer.signal);
  return timer;
}

/** BotID と同じように `fetch` を差し替え、判定が済んでから本当に送る */
const judgeBefore = (judge: () => Promise<void>) =>
  initBotId.mockImplementationOnce(() => {
    const original = globalThis.fetch;
    vi.stubGlobal("fetch", async (...args: Parameters<typeof fetch>) => {
      await judge();
      return original(...args);
    });
  });

const NOT_SENT = {
  type: "failed",
  message: expect.stringContaining("まだ送れていません"),
};

test("打った中身と隠し項目を送り、本当に残したかを返す", async () => {
  fetchMock.mockResolvedValueOnce(Response.json({ stored: true }));
  expect(await sendContact(VALUES)).toEqual({ type: "sent", stored: true });
  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
    name: "見本 太郎",
    email: "taro@example.com",
    subject: "general",
    message: "見本の問い合わせです。",
    memo: "",
  });

  fetchMock.mockResolvedValueOnce(Response.json({ stored: false }));
  expect(await sendContact(VALUES)).toEqual({ type: "sent", stored: false });
});

test("ボットの判定は、送る先と同じ住所に、無料の段階を名指しして付ける", async () => {
  fetchMock.mockResolvedValue(Response.json({ stored: true }));
  await sendContact(VALUES);
  const [path, init] = fetchMock.mock.calls[0] ?? [];
  expect(initBotId).toHaveBeenLastCalledWith({
    protect: [
      { path, method: init?.method, advancedOptions: { checkLevel: "basic" } },
    ],
  });
});

test.each([
  ["入力の直し", () => Response.json({}, { status: 400 }), "入力を見直して"],
  ["自動送信との判定", () => Response.json({}, { status: 403 }), "自動送信"],
  // 回数の制限は Vercel が返すので、中身は JSON ではない
  [
    "送りすぎ",
    () => new Response("Too many", { status: 429 }),
    "10分ほど待って",
  ],
])("%s で断られたら、その理由を返す", async (_, respond, message) => {
  fetchMock.mockImplementation(async () => respond());
  expect(await sendContact(VALUES)).toMatchObject({
    type: "failed",
    message: expect.stringContaining(message),
  });
});

test("日本語がなくて断られたら、理由を出さない", async () => {
  fetchMock.mockResolvedValue(Response.json({}, { status: 422 }));
  expect(await sendContact(VALUES)).toEqual({ type: "failed", message: KEPT });
});

test("サーバーが見つけた直す所は、知っている項目の分だけ返す", async () => {
  fetchMock.mockResolvedValue(
    Response.json(
      { errors: { email: "形が違います", other: "x" } },
      { status: 400 },
    ),
  );
  expect(await sendContact(VALUES)).toMatchObject({
    errors: { email: "形が違います" },
  });
});

test.each([
  // 書けたあとで返事だけ失敗することがある
  ["サーバーが失敗した", () => Response.json({}, { status: 500 })],
  [
    "途中のサーバーが止めた",
    () => new Response("Bad Gateway", { status: 502 }),
  ],
  // 通信フィルターの遮断の画面など
  ["200 で知らない中身が返った", () => new Response("<html></html>")],
  ["200 で stored のない中身が返った", () => Response.json({})],
])("%s ときは、届いたか分からないと伝える", async (_, respond) => {
  fetchMock.mockImplementation(async () => respond());
  expect(await sendContact(VALUES)).toEqual({
    type: "unknown",
    message: expect.stringContaining("いつもと違う返事"),
  });
});

test("送ったあとに通信が切れたら、届いたか分からないと伝える", async () => {
  fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
  expect(await sendContact(VALUES)).toEqual({
    type: "unknown",
    message: expect.stringContaining("通信が止まりました"),
  });
});

test("送ったあと、返事がないまま時間が過ぎたら、待つのをやめて、届いたか分からないと伝える", async () => {
  const timer = stubTimeout();
  fetchMock.mockReturnValue(new Promise(() => {}));
  const sent = sendContact(VALUES);
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
  timer.abort();
  expect(await sent).toEqual({
    type: "unknown",
    message: expect.stringContaining("待っても返事が来なかった"),
  });
});

test("判定の部品を読み終わらないまま時間が過ぎたら、まだ送れていないと伝える", async () => {
  const timer = stubTimeout();
  const sent = sendContact(VALUES);
  timer.abort();
  expect(await sent).toEqual(NOT_SENT);
});

test("判定のスクリプトが止められたら、まだ送れていないと伝える", async () => {
  // BotID は、スクリプトを読み込めないと Event を投げる
  judgeBefore(() => Promise.reject(new Event("error")));
  expect(await sendContact(VALUES)).toEqual(NOT_SENT);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("判定が答えないまま時間が過ぎたら、届いたかもしれないとは言わず、まだ送れていないと伝える", async () => {
  const timer = stubTimeout();
  const judge = vi.fn(() => new Promise<void>(() => {}));
  judgeBefore(judge);
  const sent = sendContact(VALUES);
  await vi.waitFor(() => expect(judge).toHaveBeenCalled());
  timer.abort();
  expect(await sent).toEqual(NOT_SENT);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("失敗したら、残っている判定のスクリプトを全部外し、次に送るときに読み込み直せるようにする", async () => {
  judgeBefore(() => Promise.reject(new Event("error")));
  await sendContact(VALUES);
  expect(removeScript.mock.calls.flat()).toEqual(["used", "failed"]);
});

test("外すスクリプトの置き場所は、入れてある版の BotID が差し込むものと同じにする", async () => {
  const querySelectorAll = vi.fn<(selector: string) => []>(() => []);
  vi.stubGlobal("document", { querySelectorAll });
  judgeBefore(() => Promise.reject(new Event("error")));
  await sendContact(VALUES);
  const selector = querySelectorAll.mock.calls[0]?.[0] ?? "";
  const folder = /^script\[src\^="(\/.+\/)"\]$/.exec(selector)?.[1];
  expect(folder).toBeDefined();
  const botid = readFileSync(
    new URL(
      "../../../node_modules/botid/dist/client/core/index.mjs",
      import.meta.url,
    ),
    "utf8",
  );
  expect(botid).toContain(folder);
});

test("判定の用意に失敗したら、送らずに伝え、次に送るときにやり直す", async () => {
  initBotId.mockImplementationOnce(() => {
    throw new Error("ChunkLoadError");
  });
  fetchMock.mockResolvedValue(Response.json({ stored: true }));
  expect(await sendContact(VALUES)).toEqual(NOT_SENT);
  expect(fetchMock).not.toHaveBeenCalled();
  expect(await sendContact(VALUES)).toEqual({ type: "sent", stored: true });
});
