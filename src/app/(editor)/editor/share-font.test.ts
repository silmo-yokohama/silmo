// 仕様: OVW-quality
import { afterEach, describe, expect, test, vi } from 'vitest';

import { loadFont } from './share-font';

const css = (url: string) => new Response(`src: url(${url}) format('truetype');`);
const FONT = 'https://fonts.gstatic.com/l/font?kit=a';

/** 呼ばれるたびに、並べた順に返す */
function answer(...responses: (Response | Error)[]) {
  const fetch = vi.fn(async (url: string) => {
    void url;
    const next = responses.shift() ?? new Error('もう返すものがありません');
    if (next instanceof Error) throw next;
    return next;
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

afterEach(() => vi.unstubAllGlobals());

describe('共有用の画像のフォント', () => {
  test('使う文字だけを頼んで、フォントの中身を返す', async () => {
    const fetch = answer(css(FONT), new Response('font'));
    const font = await loadFont('Noto Sans JP', 700, '清&水');
    expect(new TextDecoder().decode(font)).toBe('font');
    expect(new URL(fetch.mock.calls[0][0]).searchParams.get('text')).toBe('清&水');
    expect(fetch.mock.calls[1][0]).toBe(FONT);
  });

  test('1回の失敗では、あきらめない', async () => {
    answer(
      new Error('切れた'),
      css(FONT),
      new Response('', { status: 500 }),
      css(FONT),
      new Response('font'),
    );
    await expect(loadFont('Noto Sans JP', 700, 'あ')).resolves.toBeInstanceOf(ArrayBuffer);
  });

  test('何度試してもだめなら、投げる。知らないサイトからは取らない', async () => {
    const fetch = answer(...Array.from({ length: 9 }, () => css('https://example.com/font')));
    await expect(loadFont('Noto Sans JP', 700, 'あ')).rejects.toThrow('フォントを取れません');
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});
