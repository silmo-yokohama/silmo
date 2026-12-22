// 仕様: SCR-contact
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

vi.mock('botid/client/core', () => ({ initBotId: vi.fn() }));

const fetchMock = vi.fn();
let store: typeof import('./contact-store');

beforeEach(async () => {
  vi.stubGlobal('fetch', fetchMock);
  // 書きかけは部品の外に置いてあるので、テストごとに読み込み直して空にする
  vi.resetModules();
  store = await import('./contact-store');
});
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

function fill() {
  store.editContact('name', '見本 太郎');
  store.editContact('email', 'taro@example.com');
  store.editContact('message', '見本の問い合わせです。');
}

test('直す所があれば送らず、項目ごとの理由を出す。直したら、その理由だけ消える', async () => {
  await store.submitContact();
  expect(fetchMock).not.toHaveBeenCalled();
  expect(Object.keys(store.getContactState().errors)).toEqual(['name', 'email', 'message']);

  store.editContact('name', '見本 太郎');
  expect(Object.keys(store.getContactState().errors)).toEqual(['email', 'message']);
});

test('打っている間は、送るまで理由を出さない', () => {
  store.editContact('email', 'taro');
  expect(store.getContactState().errors).toEqual({});
});

test('送れたら書きかけを消し、届いたかどうかを残す', async () => {
  fetchMock.mockResolvedValue(Response.json({ stored: true }));
  fill();
  await store.submitContact();
  expect(store.getContactState()).toMatchObject({
    phase: 'sent',
    stored: true,
    values: { name: '', email: '', message: '' },
  });
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
    name: '見本 太郎',
    email: 'taro@example.com',
    subject: 'general',
    message: '見本の問い合わせです。',
    memo: '',
  });

  store.restartContact();
  expect(store.getContactState().phase).toBe('editing');
});

test('プレビューで残さなかったときは、届いていないと分かる', async () => {
  fetchMock.mockResolvedValue(Response.json({ stored: false }));
  fill();
  await store.submitContact();
  expect(store.getContactState()).toMatchObject({ phase: 'sent', stored: false });
});

test.each([
  ['ボットの判定で断られた', () => Response.json({}, { status: 403 }), '自動送信'],
  // 回数の制限は Vercel が返すので、中身は JSON ではない
  ['回数の制限で断られた', () => new Response('Too many', { status: 429 }), '10分ほど待って'],
  ['サーバーが失敗した', () => Response.json({}, { status: 500 }), 'サーバー側の問題'],
])('%s ときは、理由を出して書きかけを残す', async (_, respond, message) => {
  fetchMock.mockImplementation(async () => respond());
  fill();
  await store.submitContact();
  const state = store.getContactState();
  expect(state.phase).toBe('failed');
  expect(state.message).toContain(message);
  expect(state.values.message).toBe('見本の問い合わせです。');
});

test('通信が切れたときも、理由を出して書きかけを残す', async () => {
  fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
  fill();
  await store.submitContact();
  expect(store.getContactState()).toMatchObject({
    phase: 'failed',
    message: expect.stringContaining('届いたか確かめられません'),
    values: { name: '見本 太郎' },
  });
});

test('サーバーが見つけた直す所は、その項目に出す', async () => {
  fetchMock.mockResolvedValue(
    Response.json({ errors: { email: '形が違います', other: 'x' } }, { status: 400 }),
  );
  fill();
  await store.submitContact();
  expect(store.getContactState().errors).toEqual({ email: '形が違います' });
});

test('送っている間にもう一度押しても、1回しか送らない', async () => {
  fetchMock.mockResolvedValue(Response.json({ stored: true }));
  fill();
  await Promise.all([store.submitContact(), store.submitContact()]);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
