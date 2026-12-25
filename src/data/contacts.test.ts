// 設計: DAT-contacts
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import type { Contact } from "@/domain/contact";

import { createContact, storesContacts } from "./contacts";

const CONTACT: Contact = {
  name: "見本 太郎",
  email: "taro@example.com",
  subject: "bug",
  message: "見本の問い合わせです。",
};
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("MICROCMS_SERVICE_DOMAIN", "example");
  vi.stubEnv("MICROCMS_API_KEY", "dummy");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  fetchMock.mockReset();
});

test("対応状況をいつも「未対応」にして、contacts に1件作る", async () => {
  fetchMock.mockResolvedValue(Response.json({ id: "a" }, { status: 201 }));
  await createContact(CONTACT);

  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, init] = fetchMock.mock.calls[0] ?? [];
  expect(String(url)).toMatch(/\/contacts$/);
  expect(init?.method).toBe("POST");
  expect(JSON.parse(String(init?.body))).toEqual({
    ...CONTACT,
    subject: ["bug"],
    status: ["未対応"],
  });
});

test("microCMS に断られたら、失敗を伝える", async () => {
  fetchMock.mockResolvedValue(
    Response.json({ message: "bad request" }, { status: 400 }),
  );
  await expect(createContact(CONTACT)).rejects.toThrow();
});

test("残してよいのは本番だけ", () => {
  for (const [env, expected] of [
    ["production", true],
    ["preview", false],
    ["development", false],
    ["", false],
  ] as const) {
    vi.stubEnv("VERCEL_ENV", env);
    expect(storesContacts(), env).toBe(expected);
  }
});
