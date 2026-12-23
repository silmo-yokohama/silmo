// 仕様: docs/development/quality.md#テスト
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  // `@/` で読む形を、tsconfig.json の paths から取る
  resolve: { tsconfigPaths: true },
  // Claude Code が作業用に作る写しのテストを、二重に回さない
  test: { exclude: [...configDefaults.exclude, ".claude/worktrees/**"] },
});
