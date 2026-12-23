// 仕様: OVW-quality
import { expect, test } from 'vitest';

import type { Project } from './project';
import { listSiteUrls } from './site-urls';
import type { Work } from './work';

const work = (id: string, origin: Work['origin']): Work => ({
  id,
  origin,
  period: { start: '2024-04' },
  title: '題',
  role: '役割',
  phases: [],
  stack: {},
});
const project = (id: string, origin: Project['origin']): Project => ({
  id,
  origin,
  name: '名前',
  stack: [],
  links: {},
});
const works = [work('real&1', 'partial'), work('sample', 'sample')];
const projects = [project('app', 'partial'), project('sample', 'sample')];

test('本物のページだけを並べる。見本、設定、遊びのファイル、スキルシートは入れない', () => {
  const urls = listSiteUrls({ works, projects, profile: { learningOrigin: 'sample' } });
  expect(urls).toEqual(
    [
      '/works',
      '/works/real&1',
      '/projects',
      '/projects/app',
      '/',
      '/contact',
      '/skills.yml',
      '/privacy',
      '/terms',
    ].map((path) => `https://silmo.jp${path}`),
  );
});

test('学習の記録は、本物が入ったら載せる', () => {
  const urls = listSiteUrls({ works, projects, profile: { learningOrigin: 'full' } });
  expect(urls).toContain('https://silmo.jp/learning');
});
