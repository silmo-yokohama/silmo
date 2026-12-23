// 仕様: SCR-redirects
import { expect, test } from 'vitest';

import { redirects } from './redirects';

test('前のサイトの住所は、どれも恒久的に転送する', () => {
  const list = redirects({});
  expect(list.map(({ source, destination }) => [source, destination])).toEqual([
    ['/about', '/'],
    ['/career/:id*', '/works'],
    ['/sandbox/:id*', '/projects/:id*'],
    ['/blog/:slug*', '/'],
  ]);
  expect(list.every(({ permanent }) => permanent)).toBe(true);
});

test('対応表にある業務経歴は、一覧への転送より先に、今の ID のページへ送る', () => {
  const sources = redirects({ abc: 'ec-renewal' }).map(({ source }) => source);
  expect(redirects({ abc: 'ec-renewal' })).toContainEqual({
    source: '/career/abc',
    destination: '/works/ec-renewal',
    permanent: true,
  });
  expect(sources.indexOf('/career/abc')).toBeLessThan(sources.indexOf('/career/:id*'));
});
