import type { NextConfig } from 'next';

import { COMMON_HEADERS, CURRENT_SITE_CSP, editorHeaders } from './src/lib/security-headers';

/**
 * 作りかけのエディタの画面を出すか。
 * `page.editor.tsx` や `route.editor.ts` のような名前のファイルは、ここで認めたときだけページになる。
 * 本番では認めないので、エディタの画面は組み立てにも入らず、住所を開いても「見つからない」になる
 */
const showsEditor = process.env.VERCEL_ENV !== 'production';

const nextConfig: NextConfig = {
  pageExtensions: ['tsx', 'ts', ...(showsEditor ? ['editor.tsx', 'editor.ts'] : [])],
  experimental: {
    // 一番外側の枠が2つある間、住所がどこにも当たらないときの画面を app/global-not-found.tsx で決める
    globalNotFound: true,
    // 通信が切れても画面ごと読み直さず、枠を残して待つ。公開中のサイトの動きは変えない
    useOffline: showsEditor,
  },
  env: {
    // ステータスバーに出すデプロイの日時。組み立てた時刻で代える
    BUILD_TIME: new Date().toISOString(),
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.microcms-assets.io', // microCMS画像CDN
      },
    ],
  },
  // 使っている道具の名前を、応答に書かない
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/(.*)', headers: [...COMMON_HEADERS, CURRENT_SITE_CSP] },
      // 同じ名前のヘッダーは、あとに並べたほうが効く。切り替えのときに、上と1つにまとめる
      ...(showsEditor
        ? [
            {
              source: '/editor/:path*',
              headers: editorHeaders({ development: process.env.NODE_ENV === 'development' }),
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;
