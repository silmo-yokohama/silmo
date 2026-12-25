// 仕様: docs/development/quality.md#作業する-ai-の権限
import { spawnSync } from "node:child_process";
import { accessSync, constants } from "node:fs";

import { expect, test } from "vitest";

const HOOK = ".githooks/pre-push";

/** Git は、push するものを「手元の名前 手元の SHA 先の名前 先の SHA」の行で渡す */
const push = (...remoteRefs: string[]) =>
  spawnSync("sh", [HOOK, "origin", "https://example.com/repository.git"], {
    input: remoteRefs.map((ref) => `HEAD aaa ${ref} bbb\n`).join(""),
  }).status;

test("main へ直接 push すると止まる。ほかのブランチと一緒でも止まる", () => {
  expect(push("refs/heads/main")).toBe(1);
  expect(push("refs/heads/feat/a", "refs/heads/main")).toBe(1);
});

test("ほかのブランチとタグは止めない", () => {
  expect(push("refs/heads/feat/a", "refs/heads/feat/main")).toBe(0);
  expect(push("refs/tags/v2.0.0")).toBe(0);
  expect(push()).toBe(0);
});

test("実行の権限がある。ないと、Git は黙って飛ばす", () => {
  expect(() => accessSync(HOOK, constants.X_OK)).not.toThrow();
});
