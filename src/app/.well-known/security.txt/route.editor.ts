// 仕様: OVW-quality
import { SITE } from '@/lib/constants';

export const dynamic = 'force-static';

/** 書いた日からの期限（日）。RFC 9116 は、1年より短くするよう勧めている */
const VALID_DAYS = 360;

/** 弱い所を見つけた人に、知らせる先を伝える決まったファイル（RFC 9116） */
export function GET() {
  const builtAt = new Date(process.env.BUILD_TIME ?? Date.now());
  const expires = new Date(builtAt.getTime() + VALID_DAYS * 24 * 60 * 60 * 1000);
  const lines = [
    `Contact: ${SITE.url}/contact`,
    `Expires: ${expires.toISOString()}`,
    'Preferred-Languages: ja',
    `Canonical: ${SITE.url}/.well-known/security.txt`,
  ];
  return new Response(`${lines.join('\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
