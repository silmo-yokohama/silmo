// 仕様: API-common
// 設計: ARC-api
import { createHmac } from "node:crypto";

import { expect, test } from "vitest";

import { changedApi, isSignedByMicrocms } from "./webhook";

const BODY = Buffer.from('{"api":"careers"}');
const sign = (body: Buffer, secret: string) =>
  createHmac("sha256", secret).update(body).digest("hex");

test("シークレットと本文から計算した署名だけを通す", () => {
  expect(isSignedByMicrocms(BODY, sign(BODY, "secret"), "secret")).toBe(true);
});

test("署名がない、シークレットが違う、本文が書き換えられた、長さが違うものは断る", () => {
  const other = Buffer.from('{"api":"profile"}');
  expect(isSignedByMicrocms(BODY, null, "secret")).toBe(false);
  expect(isSignedByMicrocms(BODY, "", "secret")).toBe(false);
  expect(isSignedByMicrocms(BODY, "abc", "secret")).toBe(false);
  expect(isSignedByMicrocms(BODY, sign(BODY, "other"), "secret")).toBe(false);
  expect(isSignedByMicrocms(other, sign(BODY, "secret"), "secret")).toBe(false);
});

const SHOWN = ["careers", "profile"] as const;

test("本文から、中身の変わった API の名前を読む。問い合わせは、サイトに出さなくても見分ける", () => {
  const read = (api: string) =>
    changedApi(Buffer.from(JSON.stringify({ api })), SHOWN);
  expect(read("careers")).toBe("careers");
  expect(read("contacts")).toBe("contacts");
});

test.each(["", "{", "null", "[]", "{}", '{"api":"blogs"}', '{"api":1}'])(
  "本文が %j なら、どの API か分からないものとして扱う",
  (body) => {
    expect(changedApi(Buffer.from(body), SHOWN)).toBeUndefined();
  },
);
