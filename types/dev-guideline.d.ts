// 仕様: docs/development/quality.md#自動の検査
// 検査の道具 dev-guideline は型を持たないので、使うものだけをここで決める
declare module "dev-guideline/eslint-next" {
  import type { Linter } from "eslint";

  export const nextLayers: Linter.Config[];
}
