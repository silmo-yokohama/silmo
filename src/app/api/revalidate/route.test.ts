// 仕様: API-revalidate, API-common
// 設計: ARC-api
import { createHmac } from "node:crypto";

import { revalidateTag } from "next/cache";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { POST } from "./route";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

const SECRET = "test-secret";
beforeEach(() => {
  vi.stubEnv("MICROCMS_WEBHOOK_SECRET", SECRET);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

const sign = (body: string, secret = SECRET) =>
  createHmac("sha256", secret).update(body).digest("hex");
async function post(body: string, signature?: string) {
  const response = await POST(
    new Request("https://example.com/api/revalidate", {
      method: "POST",
      body,
      headers: signature ? { "x-microcms-signature": signature } : {},
    }),
  );
  const answer = (await response.json()) as { message: string };
  return { status: response.status, message: answer.message };
}

test.each(["careers", "sandboxes", "profile"])(
  "%s が変わったら、その控えに古い印を付けて、新しくしたと返す。捨てないので、読み直しに失敗しても前の中身が出る",
  async (api) => {
    const body = JSON.stringify({ service: "example", api, type: "edit" });
    const answer = await post(body, sign(body));
    expect(answer).toEqual({
      status: 200,
      message: `${api}の表示を新しくしました`,
    });
    expect(vi.mocked(revalidateTag).mock.calls).toEqual([[api, "max"]]);
  },
);

test("問い合わせが変わったときは、何も新しくしない", async () => {
  const body = JSON.stringify({ api: "contacts" });
  expect((await post(body, sign(body))).status).toBe(200);
  expect(revalidateTag).not.toHaveBeenCalled();
});

test("署名がないか、違うシークレットの署名なら、401で断る", async () => {
  const body = JSON.stringify({ api: "careers" });
  for (const signature of [undefined, sign(body, "other"), "broken"]) {
    expect(await post(body, signature)).toEqual({
      status: 401,
      message: "署名が合いません",
    });
  }
  expect(revalidateTag).not.toHaveBeenCalled();
});

test("本文が読めないか、知らない API なら、400で断る", async () => {
  for (const body of ["", "{", "null", "[]", "{}", '{"api":"blogs"}']) {
    expect((await post(body, sign(body))).status, body).toBe(400);
  }
  expect(revalidateTag).not.toHaveBeenCalled();
});

test("サイトにシークレットがなければ、署名が合っていても500で断る", async () => {
  vi.stubEnv("MICROCMS_WEBHOOK_SECRET", "");
  const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const body = JSON.stringify({ api: "careers" });
  expect((await post(body, sign(body, ""))).status).toBe(500);
  expect(revalidateTag).not.toHaveBeenCalled();
  expect(log).toHaveBeenCalledOnce();
});
