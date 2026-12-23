// 仕様: docs/development/quality.md#テスト
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  // `@/` で読む形を、tsconfig.json の paths から取る
  resolve: { tsconfigPaths: true },
  // Claude Code が作業用に作る写しのテストを、二重に回さない
  test: {
    exclude: [...configDefaults.exclude, ".claude/worktrees/**"],
    // 通っていない行と分かれ道を、CI の記録に出す（共通の QA-04）。テストが読まないファイルも数える
    coverage: {
      include: ["src/**/*.{ts,tsx}", ".claude/hooks/*.mjs", "scripts/**/*.mjs"],
      exclude: ["**/*.test.ts"],
      reporter: [["text", { skipFull: true }], "text-summary"],
    },
  },
});
