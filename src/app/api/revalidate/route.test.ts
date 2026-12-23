// 仕様: API-revalidate
import { createHmac } from 'node:crypto';

import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { POST } from './route';

const { revalidateTag } = vi.hoisted(() => ({ revalidateTag: vi.fn() }));
vi.mock('next/cache', () => ({ revalidateTag }));

const SECRET = 'dummy';
const BODY = '{"service":"example","api":"careers","type":"edit"}';
const sign = (body: string) => createHmac('sha256', SECRET).update(body).digest('hex');
const send = (body: string, headers: Record<string, string>) =>
  POST(new Request('https://example.com/api/revalidate', { method: 'POST', body, headers }));

beforeEach(() => vi.stubEnv('REVALIDATION_SECRET', SECRET));
afterEach(() => {
  vi.unstubAllEnvs();
  revalidateTag.mockReset();
});

test.each([
  ['署名', { 'x-microcms-signature': sign(BODY) }],
  ['合い言葉', { 'x-revalidation-secret': SECRET }],
])('%s が合えば、変わったデータを出しているページを新しくする', async (_, headers) => {
  expect((await send(BODY, headers)).status).toBe(200);
  expect(revalidateTag.mock.calls).toEqual([['careers', { expire: 0 }]]);
});

test('問い合わせが変わったときは、何も新しくしない', async () => {
  const body = '{"api":"contacts"}';
  expect((await send(body, { 'x-microcms-signature': sign(body) })).status).toBe(200);
  expect(revalidateTag).not.toHaveBeenCalled();
});

test.each([
  ['どちらもない', {}],
  ['合い言葉が違う', { 'x-revalidation-secret': 'x' }],
  ['別の本文の署名', { 'x-microcms-signature': sign('{}') }],
])('%s ときは 401 で断る', async (_, headers) => {
  expect((await send(BODY, headers)).status).toBe(401);
  expect(revalidateTag).not.toHaveBeenCalled();
});

test('合い言葉の環境変数がないときは、空の合い言葉でも通さない', async () => {
  vi.stubEnv('REVALIDATION_SECRET', '');
  expect((await send(BODY, { 'x-revalidation-secret': '' })).status).toBe(401);
});

test('本文が読めないときは、理由をつけて 400 で断る', async () => {
  const response = await send('api=careers', { 'x-revalidation-secret': SECRET });
  expect(response.status).toBe(400);
  expect((await response.json()).message).toBeTruthy();
});
