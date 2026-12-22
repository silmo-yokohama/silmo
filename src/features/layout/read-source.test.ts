// 仕様: SCR-common, SCR-terminal
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const fetchMock = vi.fn<(url: string) => Promise<Response>>();
let connected = true;
let events: EventTarget;

beforeEach(() => {
  vi.resetModules();
  connected = true;
  events = new EventTarget();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('window', events);
  vi.stubGlobal('navigator', {
    get onLine() {
      return connected;
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

test('2回目は控えから返し、失敗は控えに残さない', async () => {
  const { readSource } = await import('./read-source');
  fetchMock.mockResolvedValueOnce(new Response('', { status: 500 }));
  await expect(readSource('works/a b.md')).rejects.toThrow('HTTP 500');
  fetchMock.mockResolvedValueOnce(new Response('# 中身'));
  expect(await readSource('works/a b.md')).toBe('# 中身');
  expect(await readSource('works/a b.md')).toBe('# 中身');
  expect(fetchMock.mock.calls).toEqual([
    ['/api/source/works/a%20b.md'],
    ['/api/source/works/a%20b.md'],
  ]);
});

test('通信が切れている間は待ち、つながったら読む', async () => {
  const { readSource } = await import('./read-source');
  connected = false;
  fetchMock.mockResolvedValueOnce(new Response('# 中身'));
  const reading = readSource('README.md');
  await Promise.resolve();
  expect(fetchMock).not.toHaveBeenCalled();
  events.dispatchEvent(new Event('online'));
  expect(await reading).toBe('# 中身');
});
