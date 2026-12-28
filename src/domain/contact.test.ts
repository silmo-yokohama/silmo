// 仕様: SCR-contact
import { describe, expect, test } from "vitest";

import {
  checkContact,
  contactSource,
  countLetters,
  readContact,
  type ContactValues,
} from "./contact";

/** 長さを決めて作るメールアドレス */
const emailOf = (length: number) => "@example.com".padStart(length, "a");

const VALID: ContactValues = {
  name: "見本 太郎",
  email: "taro@example.com",
  subject: "consultation",
  message: "あ".repeat(10),
};

describe("入力の確かめ", () => {
  test("全部よければ、直す所はない", () => {
    expect(checkContact(VALID)).toEqual({});
  });

  test.each([
    ["お名前が空", { name: "" }, "name"],
    ["お名前が空白だけ", { name: " 　 " }, "name"],
    ["お名前が101文字", { name: "あ".repeat(101) }, "name"],
    ["メールアドレスが空", { email: "" }, "email"],
    ["メールアドレスに @ がない", { email: "taro.example.com" }, "email"],
    ["メールアドレスのドメインに点がない", { email: "taro@example" }, "email"],
    ["メールアドレスに空白がある", { email: "ta ro@example.com" }, "email"],
    ["メールアドレスが255文字", { email: emailOf(255) }, "email"],
    ["件名が選択肢にない", { subject: "nope" }, "subject"],
    ["件名が空", { subject: "" }, "subject"],
    ["メッセージが9文字", { message: "あ".repeat(9) }, "message"],
    [
      "メッセージが、空白を除くと9文字",
      { message: `${"あ".repeat(9)}\n\n ` },
      "message",
    ],
    ["メッセージが5001文字", { message: "あ".repeat(5001) }, "message"],
  ])("%s なら、その項目だけを直してもらう", (_, change, field) => {
    expect(Object.keys(checkContact({ ...VALID, ...change }))).toEqual([field]);
  });

  test.each([
    ["お名前100文字", { name: "あ".repeat(100) }],
    ["前後に空白のある、お名前100文字", { name: ` ${"あ".repeat(100)}　` }],
    ["お名前が絵文字100個", { name: "😀".repeat(100) }],
    ["メッセージ5000文字", { message: "あ".repeat(5000) }],
    [
      "後ろに改行と空白のある、メッセージ5000文字",
      { message: `${"あ".repeat(5000)}\n\n ` },
    ],
    ["メールアドレス254文字", { email: emailOf(254) }],
    [
      "記号の入ったメールアドレス",
      { email: "o'neil+silmo_1@mail.example.co.jp" },
    ],
  ])("%s は通す", (_, change) => {
    expect(checkContact({ ...VALID, ...change })).toEqual({});
  });

  test("文字数に、前後の空白は数えない", () => {
    expect(countLetters(" 見本 です\n　")).toBe(5);
    expect(countLetters("絵文字😀")).toBe(4);
    expect(countLetters("旗🇯🇵")).toBe(3);
    expect(countLetters("❤️")).toBe(2);
  });
});

describe("受け取った中身", () => {
  test("前後の空白を落とし、知らない項目（対応状況など）は捨てる", () => {
    const request = readContact({
      ...VALID,
      name: " 見本 太郎 ",
      status: ["対応済み"],
      id: "x",
    });
    expect(request).toEqual({ type: "valid", contact: VALID });
  });

  test("隠し項目に何か入っていたら、ほかが正しくても断る", () => {
    expect(readContact({ ...VALID, memo: "https://example.com" })).toEqual({
      type: "trapped",
    });
    expect(readContact({ ...VALID, memo: "" }).type).toBe("valid");
  });

  test.each([
    ["英語だけ", "We offer SEO services for your website.", "foreign"],
    ["漢字だけ", "我們提供網站優化服務請與我們聯繫", "foreign"],
    ["英語に日本語が混ざる", "Next.js の改修をお願いしたいです", "valid"],
    ["半角カタカナ", "ｻｲﾄﾉｿｳﾀﾞﾝﾃﾞｽ", "valid"],
  ])("メッセージが%s", (_, message, type) => {
    expect(readContact({ ...VALID, message }).type).toBe(type);
  });

  test.each([
    [null],
    ["文字"],
    [[]],
    [{}],
    [{ ...VALID, message: { length: 20 } }],
  ])("形の違うもの（%j）でも落ちずに断る", (body) => {
    expect(readContact(body).type).toBe("invalid");
  });
});

test("ソースには項目と上限が出て、メールアドレスは出ない", () => {
  const source = contactSource();
  expect(source).toContain("max: 100");
  expect(source).toContain("min: 10, max: 5000");
  expect(source).toContain("案件のご相談");
  expect(source).toContain("(PRIVACY.md)");
  expect(source).not.toContain("@");
});
