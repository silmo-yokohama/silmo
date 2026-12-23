// 仕様: OVW-promises
// 設計: DAT-contacts
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

import settings from "../settings.json";
import { touchesContacts } from "./block-contacts.mjs";

/** settings.json に書いたコマンドを、Claude Code と同じように動かす。止めるときの終わりの番号は 2 */
function run(stdin: string) {
  const command = settings.hooks.PreToolUse[0]?.hooks[0]?.command ?? "";
  return spawnSync("sh", ["-c", command], {
    input: stdin,
    encoding: "utf8",
    env: {
      ...process.env,
      CLAUDE_PROJECT_DIR: fileURLToPath(new URL("../..", import.meta.url)),
    },
  });
}

describe("問い合わせを触る呼び出しを見分ける", () => {
  test.each([
    "contacts",
    "Contacts",
    " contacts ",
    "/contacts",
    "contacts/abc",
  ])("%j を渡す呼び出しは、問い合わせを触る", (endpoint) => {
    expect(touchesContacts({ tool_input: { endpoint } })).toBe(true);
  });

  test("業務経歴、個人開発、プロフィールの呼び出しは、触らない", () => {
    for (const endpoint of ["careers", "sandboxes", "profile"]) {
      expect(touchesContacts({ tool_input: { endpoint } })).toBe(false);
    }
  });

  test("経歴の文の中に contacts という語があるだけなら、触らない", () => {
    const content = { summary: "contacts の画面を作った" };
    expect(
      touchesContacts({ tool_input: { endpoint: "careers", content } }),
    ).toBe(false);
  });

  test("中身の形が違って確かめられないときは、触ると見なす", () => {
    expect(touchesContacts({})).toBe(true);
    expect(touchesContacts(null)).toBe(true);
  });
});

describe("設定に書いたコマンド", () => {
  test("問い合わせを触る呼び出しは、理由を出して止める", () => {
    const { status, stderr } = run('{"tool_input":{"endpoint":"contacts"}}');
    expect(status).toBe(2);
    expect(stderr).toContain("問い合わせ");
  });

  test("ほかの呼び出しは、止めない", () => {
    expect(run('{"tool_input":{"endpoint":"careers"}}').status).toBe(0);
  });

  test("渡されたものが読めないときは、通さずに止める", () => {
    expect(run("").status).toBe(2);
  });
});
