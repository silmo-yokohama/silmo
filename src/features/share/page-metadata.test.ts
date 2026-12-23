// 仕様: SCR-common, OVW-quality
import { describe, expect, test } from 'vitest';

import { pageMetadata } from './page-metadata';

describe('ページごとの題と説明', () => {
  const page = { title: '題', path: '/works', description: '説明。' };

  test('正しい住所と、共有したときのカードを付ける', () => {
    const { alternates, openGraph, twitter, robots } = pageMetadata(page);
    expect(alternates?.canonical).toBe('/works');
    expect(openGraph).toMatchObject({ title: '題', description: '説明。', url: '/works' });
    expect(twitter).toMatchObject({ card: 'summary_large_image' });
    expect(robots).toBeUndefined();
  });

  test('架空の見本のページは、検索に載せない', () => {
    expect(pageMetadata({ ...page, hidden: true }).robots).toEqual({ index: false });
  });
});
