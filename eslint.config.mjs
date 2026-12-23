// 仕様: docs/development/quality.md#自動の検査
import { nextLayers } from "dev-guideline/eslint-next";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // フォルダの向き（NEXT-02）
  ...nextLayers,
  globalIgnores([".next/**", "next-env.d.ts", ".claude/worktrees/**"]),
]);
