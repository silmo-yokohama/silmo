// 仕様: OVW-quality
import { beforeEach, expect, test, vi } from 'vitest';

import { getProfile } from '@/data/profile';
import { getProjects } from '@/data/projects';
import { getWorks } from '@/data/works';
import { SAMPLE_PROJECT, SAMPLE_WORK } from '@/data/samples';

import { listSiteUrls } from './site-urls';
import { GET } from './sitemap.xml/route.editor';

vi.mock('@/data/works');
vi.mock('@/data/projects');
vi.mock('@/data/profile', { spy: true });

const FIXED = ['/', '/contact', '/skills.yml', '/privacy', '/terms'];
const urls = (...paths: string[]) => paths.map((path) => `https://silmo.jp${path}`);

beforeEach(() => {
  vi.mocked(getWorks).mockResolvedValue([
    { ...SAMPLE_WORK, id: 'real&1', origin: 'partial' },
    SAMPLE_WORK,
  ]);
  vi.mocked(getProjects).mockResolvedValue([
    { ...SAMPLE_PROJECT, id: 'app', origin: 'partial' },
    SAMPLE_PROJECT,
  ]);
});

test('本物のページだけを、公開したあとの住所で並べる。見本、設定、遊びのファイル、スキルシートは入れない', async () => {
  expect(await listSiteUrls()).toEqual(
    urls('/works', '/works/real&1', '/projects', '/projects/app', ...FIXED),
  );
});

test('学習の記録は、本物が入ったら載せる', async () => {
  const profile = await getProfile();
  vi.mocked(getProfile).mockResolvedValueOnce({ ...profile, learningOrigin: 'full' });
  expect(await listSiteUrls()).toContain('https://silmo.jp/learning');
});

test('sitemap では、XML の記号を書き換える', async () => {
  const xml = await (await GET()).text();
  expect(xml).toContain('<loc>https://silmo.jp/works/real&amp;1</loc>');
});
