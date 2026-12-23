// 仕様: SCR-redirects, OVW-quality
// 設計: ARC-pages, ARC-guards
import type { NextConfig } from 'next';

import { redirects } from './src/domain/redirects';
import { securityHeaders } from './src/domain/security-headers';

const nextConfig: NextConfig = {
  // `next dev` が AGENTS.md を書き足すのを止める。AI の案内は、このリポジトリの AGENTS.md だけにする
  agentRules: false,
  // 使っている道具の名前を、応答に書かない
  poweredByHeader: false,
  experimental: {
    // 通信が切れても画面ごと読み直さず、枠を残して待つ
    useOffline: true,
  },
  env: {
    // ステータスバーに出すデプロイの日時。組み立てた時刻で代える
    BUILD_TIME: new Date().toISOString(),
  },
  redirects: async () => redirects(),
  headers: async () => [
    {
      source: '/:path*',
      headers: securityHeaders({ development: process.env.NODE_ENV === 'development' }),
    },
  ],
};

export default nextConfig;
