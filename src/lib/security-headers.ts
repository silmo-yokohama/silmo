// 仕様: OVW-quality

type Header = { key: string; value: string };

const csp = (directives: Record<string, readonly string[]>) =>
  Object.entries(directives)
    .map(([name, sources]) => [name, ...sources].join(' '))
    .join('; ');

/** 全部のページに付けるヘッダー */
export const COMMON_HEADERS: Header[] = [
  // ファイルの種類を、ブラウザに推測させない
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // ほかのサイトの枠の中に出させない（古いブラウザ向け。新しいものは CSP の frame-ancestors を見る）
  { key: 'X-Frame-Options', value: 'DENY' },
  // いつも HTTPS で開かせる
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  // ほかのサイトへは、どのページから来たかを渡さない
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // 使わないブラウザの機能を止める
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

/** 公開中のサイトの CSP。Google アナリティクスの分だけ広い。切り替えのときに消す */
export const CURRENT_SITE_CSP: Header = {
  key: 'Content-Security-Policy',
  value: csp({
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      "'unsafe-inline'",
      "'unsafe-eval'",
      'https://www.googletagmanager.com',
    ],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': [
      "'self'",
      'data:',
      'https://images.microcms-assets.io',
      'https://www.googletagmanager.com',
    ],
    'font-src': ["'self'"],
    'connect-src': [
      "'self'",
      'https://www.google-analytics.com',
      'https://*.google-analytics.com',
      'https://*.analytics.google.com',
      'https://*.googletagmanager.com',
    ],
    'frame-src': ["'none'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
  }),
};

/** Microsoft Clarity の住所。送り先が何台にも分かれている */
const CLARITY = 'https://*.clarity.ms';

/**
 * エディタの画面のヘッダー。外のサイトから読み込むのは、Microsoft Clarity だけ。
 * ページを先に作っておくので、開くたびに変わる印（nonce）は使えず、画面に直接書いたスクリプトを認める
 */
export function editorHeaders({ development }: { development: boolean }): Header[] {
  return [
    {
      key: 'Content-Security-Policy',
      value: csp({
        'default-src': ["'self'"],
        // eval は、開発のときの React だけが使う
        'script-src': [
          "'self'",
          "'unsafe-inline'",
          CLARITY,
          ...(development ? ["'unsafe-eval'"] : []),
        ],
        'style-src': ["'self'", "'unsafe-inline'"],
        // Clarity は、Bing の住所の小さな画像でも Cookie をそろえる
        'img-src': ["'self'", 'data:', CLARITY, 'https://c.bing.com'],
        'font-src': ["'self'"],
        'connect-src': ["'self'", CLARITY, 'https://c.bing.com'],
        'frame-src': ["'none'"],
        'frame-ancestors': ["'none'"],
        'object-src': ["'none'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
      }),
    },
    // 開いた先や開いた元のサイトから、この画面のウィンドウを触らせない
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ];
}
