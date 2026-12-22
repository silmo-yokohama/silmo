// 仕様: OVW-quality
import { expect, test } from 'vitest';

import { listSiteUrls } from './site-urls';

test('公開したあとの住所を並べ、架空の見本、設定、遊びのファイル、スキルシートは入れない', async () => {
  // 検査の環境には microCMS の鍵がないので、業務経歴と個人開発は見本だけになる
  expect(await listSiteUrls()).toEqual([
    'https://silmo.jp/works',
    'https://silmo.jp/projects',
    'https://silmo.jp/',
    'https://silmo.jp/contact',
    'https://silmo.jp/skills.yml',
    'https://silmo.jp/privacy',
    'https://silmo.jp/terms',
  ]);
});
