// 仕様: API-revalidate
// 設計: ARC-api
import { createHmac, timingSafeEqual } from 'node:crypto';

import { revalidateTag } from 'next/cache';

import { readChangedApis } from '@/domain/revalidation';

/** 文字の比べ方の差から、合い言葉を1文字ずつ当てられないようにする */
function matches(received: string | null, expected: string): boolean {
  const [a, b] = [Buffer.from(received ?? ''), Buffer.from(expected)];
  return a.length === b.length && timingSafeEqual(a, b);
}

/** microCMS から来たか。署名か、カスタムリクエストヘッダーの合い言葉の、どちらかが合えば通す */
function isFromMicrocms({ headers }: Request, body: string): boolean {
  const secret = process.env.REVALIDATION_SECRET;
  // 合い言葉が置かれていないときは、誰も通さない
  if (!secret) return false;
  const signature = createHmac('sha256', secret).update(body).digest('hex');
  return (
    matches(headers.get('x-microcms-signature'), signature) ||
    matches(headers.get('x-revalidation-secret'), secret)
  );
}

/** 経歴データが変わったら、次に開かれたときに作り直す */
export async function POST(request: Request) {
  const body = await request.text();
  if (!isFromMicrocms(request, body)) {
    return Response.json({ message: '署名か合い言葉が違います' }, { status: 401 });
  }
  const apis = readChangedApis(body);
  if (!apis) return Response.json({ message: 'api の名前がありません' }, { status: 400 });
  // 外から呼ばれるので、古い中身をすぐに捨てる形（expire: 0）にする
  for (const api of apis) revalidateTag(api, { expire: 0 });
  return Response.json({ message: '表示を新しくしました' });
}
