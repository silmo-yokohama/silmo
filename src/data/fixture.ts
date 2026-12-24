// 仕様: SCR-learning
import { vi } from "vitest";

import { SAMPLES } from "./samples";

/** テストで、見本の学習の記録を1件もない形にする。戻すのは `vi.restoreAllMocks()` */
export function emptyLearning(): void {
  const profile = { ...SAMPLES.profile, learning: [] };
  vi.spyOn(SAMPLES, "profile", "get").mockReturnValue(profile);
}
