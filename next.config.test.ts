// 仕様: OVW-quality
// 設計: ARC-guards
import { afterEach, expect, test, vi } from "vitest";

import nextConfig from "./next.config";
import { securityHeaders } from "./src/domain/security-headers";

afterEach(() => vi.unstubAllEnvs());

test.each([
  ["production", false],
  ["development", true],
])(
  "%s では、安全のためのヘッダーを全部の住所に付ける。eval を認めるのは開発のときだけ",
  async (environment, development) => {
    vi.stubEnv("NODE_ENV", environment);
    expect(await nextConfig.headers?.()).toEqual([
      { source: "/:path*", headers: securityHeaders({ development }) },
    ]);
  },
);
