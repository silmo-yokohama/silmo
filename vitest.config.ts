// 仕様: docs/development/quality.md#テスト
import { defineConfig } from "vitest/config";

export default defineConfig({
  // `@/` で読む形を、tsconfig.json の paths から取る
  resolve: { tsconfigPaths: true },
});
