// 仕様: OVW-quality
// 設計: ARC-guards

type Header = { key: string; value: string };

/** 開発でも本番でも同じヘッダー */
const FIXED_HEADERS: readonly Header[] = [
  // ファイルの種類を、ブラウザに推測させない
  { key: "X-Content-Type-Options", value: "nosniff" },
  // ほかのサイトの枠の中に出させない。CSP の frame-ancestors を知らない古いブラウザのため
  { key: "X-Frame-Options", value: "DENY" },
  // 2年の間、いつも HTTPS で開かせる
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // ほかのサイトへは、どのページから来たかを渡さず、サイトの住所だけを渡す
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // 使わないブラウザの機能を止める
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // 開いた先や開いた元のサイトから、この画面のウィンドウを触らせない
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

/** 読み込んでよいもの。外のサイトは1つも認めない */
const contentSecurityPolicy = (development: boolean) =>
  [
    "default-src 'self'",
    // ページを先に作っておくので、開くたびに変わる印（nonce）は使えない。画面に直接書いたスクリプトを認める。
    // eval は、開発のときの React だけが使う
    `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

/** 全部のページに付ける、安全のためのヘッダー */
export function securityHeaders({
  development,
}: {
  development: boolean;
}): Header[] {
  return [
    ...FIXED_HEADERS,
    {
      key: "Content-Security-Policy",
      value: contentSecurityPolicy(development),
    },
  ];
}
