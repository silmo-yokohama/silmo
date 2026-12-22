// 設計: ARC-services, DAT-careers
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { getWorks } from './works';

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('MICROCMS_SERVICE_DOMAIN', 'example');
  vi.stubEnv('MICROCMS_API_KEY', 'dummy');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  fetchMock.mockReset();
});

const respond = (contents: object[]) =>
  Response.json({ contents, totalCount: contents.length, offset: 0, limit: 100 });

test('要る項目だけを読み、更新の知らせで捨てられるように careers のタグを付ける', async () => {
  fetchMock.mockResolvedValue(
    respond([{ id: 'a', title: '見本', start: '2024-01-10T15:00:00.000Z' }]),
  );
  const works = await getWorks();
  expect(works.map(({ id }) => id)).toEqual(['a', 'sample-ec-renewal']);

  const [url, init] = fetchMock.mock.calls[0];
  expect(String(url)).toContain('/careers?');
  expect(new URL(String(url)).searchParams.get('fields')).not.toContain('companyName');
  expect(init.next.tags).toEqual(['careers']);
});

test('microCMS が読めないときは、空の一覧にせずに失敗を伝える', async () => {
  fetchMock.mockResolvedValue(Response.json({ message: 'unauthorized' }, { status: 401 }));
  await expect(getWorks()).rejects.toThrow();
});

test('鍵がなければ読みに行かず、見本だけを返す', async () => {
  vi.stubEnv('MICROCMS_API_KEY', '');
  expect((await getWorks()).map(({ origin }) => origin)).toEqual(['sample']);
  expect(fetchMock).not.toHaveBeenCalled();
});
