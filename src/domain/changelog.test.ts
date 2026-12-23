// 設計: DAT-changelog
import { expect, test } from "vitest";

import { releaseNote } from "./changelog";

test("リリースノートの本文は、変わったことを1行ずつの箇条書きにする", () => {
  expect(
    releaseNote({
      version: "1.1.0",
      date: "2026-12-22",
      changes: [
        { kind: "feat", summary: "画面を足す" },
        { kind: "fix", summary: "直す" },
      ],
    }),
  ).toBe("- feat: 画面を足す\n- fix: 直す\n");
});
