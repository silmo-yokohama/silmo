// 仕様: SCR-contact
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const { initBotId } = vi.hoisted(() => ({ initBotId: vi.fn() }));
vi.mock("botid/client/core", () => ({ initBotId }));

const fetchMock = vi.fn<typeof fetch>();
const removeScript = vi.fn();
let store: typeof import("./contact-store");

beforeEach(async () => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("document", {
    querySelector: () => ({ remove: removeScript }),
  });
  // 書きかけは部品の外に置いてあるので、テストごとに読み込み直して空にする
  vi.resetModules();
  store = await import("./contact-store");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  removeScript.mockReset();
  fetchMock.mockReset();
});

function fill() {
  store.editContact("name", "見本 太郎");
  store.editContact("email", "taro@example.com");
  store.editContact("message", "見本の問い合わせです。");
}

test("直す所があれば送らず、項目ごとの理由を出す。直したら、その理由だけ消える", async () => {
  await store.submitContact();
  expect(fetchMock).not.toHaveBeenCalled();
  expect(Object.keys(store.getContactState().errors)).toEqual([
    "name",
    "email",
    "message",
  ]);

  store.editContact("name", "見本 太郎");
  expect(Object.keys(store.getContactState().errors)).toEqual([
    "email",
    "message",
  ]);
});

test("打っている間は、送るまで理由を出さない", () => {
  store.editContact("email", "taro");
  expect(store.getContactState().errors).toEqual({});
});

test("送れたら書きかけを消し、届いたかどうかを残す", async () => {
  fetchMock.mockResolvedValue(Response.json({ stored: true }));
  fill();
  await store.submitContact();
  expect(store.getContactState()).toMatchObject({
    phase: "sent",
    stored: true,
    values: { name: "", email: "", message: "" },
  });
  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
    name: "見本 太郎",
    email: "taro@example.com",
    subject: "general",
    message: "見本の問い合わせです。",
    memo: "",
  });

  store.restartContact();
  expect(store.getContactState().phase).toBe("editing");
});

test("ボットの判定は、送る先と同じ住所に、無料の段階を名指しして付ける", async () => {
  fetchMock.mockResolvedValue(Response.json({ stored: true }));
  fill();
  await store.submitContact();
  const [path, init] = fetchMock.mock.calls[0] ?? [];
  expect(initBotId).toHaveBeenLastCalledWith({
    protect: [
      { path, method: init?.method, advancedOptions: { checkLevel: "basic" } },
    ],
  });
});

test("プレビューで残さなかったときは、届いていないと分かる", async () => {
  fetchMock.mockResolvedValue(Response.json({ stored: false }));
  fill();
  await store.submitContact();
  expect(store.getContactState()).toMatchObject({
    phase: "sent",
    stored: false,
  });
});

test.each([
  [
    "ボットの判定で断られた",
    () => Response.json({}, { status: 403 }),
    "自動送信",
  ],
  // 回数の制限は Vercel が返すので、中身は JSON ではない
  [
    "回数の制限で断られた",
    () => new Response("Too many", { status: 429 }),
    "10分ほど待って",
  ],
])("%s ときは、理由を出して書きかけを残す", async (_, respond, message) => {
  fetchMock.mockImplementation(async () => respond());
  fill();
  await store.submitContact();
  const state = store.getContactState();
  expect(state.phase).toBe("failed");
  expect(state.message).toContain(message);
  expect(state.values.message).toBe("見本の問い合わせです。");
});

test("返事がないまま時間が過ぎたら、送信中のまま止めずに、書きかけを残して分からないと伝える", async () => {
  const timer = new AbortController();
  vi.spyOn(AbortSignal, "timeout").mockReturnValue(timer.signal);
  fetchMock.mockReturnValue(new Promise(() => {}));
  fill();
  const sent = store.submitContact();
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
  timer.abort();
  await sent;
  expect(store.getContactState()).toMatchObject({
    phase: "unknown",
    message: expect.stringContaining("待っても返事が来なかった"),
    values: { name: "見本 太郎" },
  });
  // 次に送るときに読み込み直せるように、残ったスクリプトを外す
  expect(removeScript).toHaveBeenCalled();
});

test("送る準備のまま時間が過ぎたら、まだ送れていないと伝える", async () => {
  const timer = new AbortController();
  vi.spyOn(AbortSignal, "timeout").mockReturnValue(timer.signal);
  fill();
  const sent = store.submitContact();
  timer.abort();
  expect(await sent).toBe("failed");
  expect(store.getContactState().message).toContain("まだ送れていません");
});

test("送り始めたときだけ、結果を待てる約束を返す", async () => {
  expect(store.submitContact()).toBeNull();

  fetchMock.mockResolvedValueOnce(Response.json({}, { status: 403 }));
  fill();
  const failed = store.submitContact();
  expect(store.submitContact()).toBeNull();
  expect(await failed).toBe("failed");

  fetchMock.mockResolvedValueOnce(Response.json({ stored: false }));
  expect(await store.submitContact()).toBe("trial");

  store.restartContact();
  fetchMock.mockResolvedValueOnce(Response.json({ stored: true }));
  fill();
  expect(await store.submitContact()).toBe("sent");
});

test("日本語がなくて断られたら、理由を出さない", async () => {
  fetchMock.mockResolvedValue(Response.json({}, { status: 422 }));
  fill();
  await store.submitContact();
  expect(store.getContactState().message).toBe(
    "入力した内容は、消さずに残しています。",
  );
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
])(
  "%s ときは、届いたか分からないと伝え、書きかけを残す",
  async (_, respond) => {
    fetchMock.mockImplementation(async () => respond());
    fill();
    expect(await store.submitContact()).toBe("unknown");
    expect(store.getContactState()).toMatchObject({
      phase: "unknown",
      message: expect.stringContaining("いつもと違う返事"),
      values: { message: "見本の問い合わせです。" },
    });
  },
);

/** BotID と同じように `fetch` を差し替え、判定が済んでから本当に送る */
const judgeBefore = (judge: () => Promise<void>) =>
  initBotId.mockImplementationOnce(() => {
    const original = globalThis.fetch;
    vi.stubGlobal("fetch", async (...args: Parameters<typeof fetch>) => {
      await judge();
      return original(...args);
    });
  });

test("判定のスクリプトが止められたら、まだ送れていないと伝える", async () => {
  // BotID は、スクリプトを読み込めないと Event を投げる
  judgeBefore(() => Promise.reject(new Event("error")));
  fill();
  expect(await store.submitContact()).toBe("failed");
  expect(store.getContactState().message).toContain("まだ送れていません");
  expect(fetchMock).not.toHaveBeenCalled();
});

test("判定が答えないまま時間が過ぎたら、届いたかもしれないとは言わず、まだ送れていないと伝える", async () => {
  const timer = new AbortController();
  vi.spyOn(AbortSignal, "timeout").mockReturnValue(timer.signal);
  const judge = vi.fn(() => new Promise<void>(() => {}));
  judgeBefore(judge);
  fill();
  const sent = store.submitContact();
  await vi.waitFor(() => expect(judge).toHaveBeenCalled());
  timer.abort();
  expect(await sent).toBe("failed");
  expect(store.getContactState().message).toContain("まだ送れていません");
  expect(fetchMock).not.toHaveBeenCalled();
});

test("判定の用意に失敗したら、送らずに伝え、次に送るときにやり直す", async () => {
  initBotId.mockImplementationOnce(() => {
    throw new Error("ChunkLoadError");
  });
  fetchMock.mockResolvedValue(Response.json({ stored: true }));
  fill();
  expect(await store.submitContact()).toBe("failed");
  expect(store.getContactState().message).toContain("まだ送れていません");
  expect(fetchMock).not.toHaveBeenCalled();
  expect(await store.submitContact()).toBe("sent");
});

test("隠し項目が埋まって断られたら、次は通るように空に戻す", async () => {
  fetchMock.mockResolvedValue(Response.json({}, { status: 403 }));
  fill();
  store.editTrap("自動入力");
  await store.submitContact();
  expect(store.getContactState().trap).toBe("");
});

test("通信が切れたときも、理由を出して書きかけを残す", async () => {
  fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
  fill();
  await store.submitContact();
  expect(store.getContactState()).toMatchObject({
    phase: "unknown",
    message: expect.stringContaining("通信が止まりました"),
    values: { name: "見本 太郎" },
  });
});

test("サーバーが見つけた直す所は、その項目に出す", async () => {
  fetchMock.mockResolvedValue(
    Response.json(
      { errors: { email: "形が違います", other: "x" } },
      { status: 400 },
    ),
  );
  fill();
  await store.submitContact();
  expect(store.getContactState().errors).toEqual({ email: "形が違います" });
});

test("送っている間にもう一度押しても、1回しか送らない", async () => {
  fetchMock.mockResolvedValue(Response.json({ stored: true }));
  fill();
  await Promise.all([store.submitContact(), store.submitContact()]);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
