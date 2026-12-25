// 仕様: OVW-quality, SCR-common
// 設計: ARC-pages, ARC-guards
import type { NextConfig } from "next";

import { CACHE_SECONDS } from "./src/domain/cache";
import { redirects } from "./src/domain/redirects";
import { securityHeaders } from "./src/domain/security-headers";

const nextConfig: NextConfig = {
  // ステータスバーに出すデプロイの日時。組み立てた時刻で代える
  env: { BUILD_TIME: new Date().toISOString() },
  // `next dev` が AGENTS.md を書き足すのを止める。案内は、このリポジトリで書いたものだけにするため
  agentRules: false,
  // 通信が切れている間は、枠を残したまま待ち、つながったら続きを読む
  // 一度開いたファイルは、サーバーの控えと同じ1時間、待たずに出す。既定の5分だと、読み返したときに待たせる
  experimental: { useOffline: true, staleTimes: { static: CACHE_SECONDS } },
  // 使っている道具の名前を、応答で知らせない
  poweredByHeader: false,
  redirects: async () => redirects(),
  headers: async () => [
    {
      source: "/:path*",
      headers: securityHeaders({
        development: process.env.NODE_ENV === "development",
      }),
    },
  ],
};

export default nextConfig;
