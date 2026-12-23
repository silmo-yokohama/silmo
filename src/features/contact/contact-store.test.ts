// 仕様: SCR-contact
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import type { sendContact } from "./send-contact";

const { send } = vi.hoisted(() => ({ send: vi.fn<typeof sendContact>() }));
vi.mock("./send-contact", () => ({ sendContact: send }));

let store: typeof import("./contact-store");

beforeEach(async () => {
  // 書きかけは部品の外に置いてあるので、テストごとに読み込み直して空にする
  vi.resetModules();
  store = await import("./contact-store");
});
afterEach(() => {
  send.mockReset();
});

function fill() {
  store.editContact("name", "見本 太郎");
  store.editContact("email", "taro@example.com");
  store.editContact("message", "見本の問い合わせです。");
}

test("直す所があれば送らず、項目ごとの理由を出す。直したら、その理由だけ消える", () => {
  expect(store.submitContact()).toBeNull();
  expect(send).not.toHaveBeenCalled();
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

test("送れたら書きかけを消し、届いたかどうかを残す。もう1件書くときは、空のフォームに戻す", async () => {
  send.mockResolvedValue({ type: "sent", stored: true });
  fill();
  await store.submitContact();
  expect(send).toHaveBeenCalledWith({
    name: "見本 太郎",
    email: "taro@example.com",
    subject: "general",
    message: "見本の問い合わせです。",
    memo: "",
  });
  const empty = { name: "", email: "", subject: "general", message: "" };
  expect(store.getContactState()).toMatchObject({
    phase: "sent",
    stored: true,
    values: empty,
  });

  store.restartContact();
  expect(store.getContactState()).toMatchObject({
    phase: "editing",
    values: empty,
  });
});

test("プレビューで残さなかったときは、届いていないと分かる", async () => {
  send.mockResolvedValue({ type: "sent", stored: false });
  fill();
  expect(await store.submitContact()).toBe("trial");
  expect(store.getContactState()).toMatchObject({
    phase: "sent",
    stored: false,
  });
});

test.each(["failed", "unknown"] as const)(
  "送れたと言えないとき（%s）は、理由を出して、書きかけを残す",
  async (type) => {
    send.mockResolvedValue({ type, message: "理由" });
    fill();
    expect(await store.submitContact()).toBe(type);
    expect(store.getContactState()).toMatchObject({
      phase: type,
      message: "理由",
      values: { name: "見本 太郎", message: "見本の問い合わせです。" },
    });
  },
);

test("サーバーが見つけた直す所は、その項目に出す", async () => {
  const errors = { email: "形が違います" };
  send.mockResolvedValue({ type: "failed", message: "理由", errors });
  fill();
  await store.submitContact();
  expect(store.getContactState().errors).toEqual(errors);
});

test("隠し項目が埋まって断られたら、次は通るように空に戻す", async () => {
  send.mockResolvedValue({ type: "failed", message: "理由" });
  fill();
  store.editTrap("自動入力");
  await store.submitContact();
  expect(send).toHaveBeenCalledWith(
    expect.objectContaining({ memo: "自動入力" }),
  );
  expect(store.getContactState().trap).toBe("");
});

test("送っている間にもう一度押しても、1回しか送らない", async () => {
  send.mockResolvedValue({ type: "sent", stored: true });
  fill();
  const first = store.submitContact();
  expect(store.submitContact()).toBeNull();
  expect(await first).toBe("sent");
  expect(send).toHaveBeenCalledTimes(1);
});
