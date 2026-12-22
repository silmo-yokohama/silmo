// 仕様: SCR-common, SCR-readme, SCR-work, SCR-works, SCR-project, SCR-skills, SCR-learning
import { describe, expect, test } from 'vitest';

import {
  learningSource,
  projectSource,
  projectsSource,
  readmeSource,
  skillsSource,
  toSkillRows,
  workSource,
  worksSource,
} from './documents';
import type { Change } from './changelog';
import type { Profile } from './profile';
import type { Work } from './work';

/** DAT-careers にある見本と同じ中身 */
const WORK: Work = {
  id: 'ec-renewal',
  origin: 'full',
  period: { start: '2024-04', end: '2025-03' },
  title: '大規模 EC サイトのフロント刷新',
  industry: 'EC',
  contract: '常駐',
  role: 'フロントエンドリード',
  phases: ['基本設計', '詳細設計', '実装', 'テスト'],
  teamSize: 8,
  stack: { frontend: ['Next.js', 'TypeScript'], backend: ['Go'], infra: ['AWS'] },
  summary: '古い画面を作り直して、表示を速くした',
  story: {
    problem: '表示が遅く、途中で離れる人が多かった',
    action: '画像の配信とデータの取り方を見直した',
    result: '表示がだいたい4割速くなった',
  },
  aside: '金曜の本番リリースは二度としない',
};

describe('業務経歴のソース', () => {
  test('設計書の見本と同じ形になる', () => {
    expect(workSource(WORK)).toBe(`---
id: ec-renewal
period: { start: 2024-04, end: 2025-03 }
industry: EC
contract: 常駐
role: フロントエンドリード
phases: [基本設計, 詳細設計, 実装, テスト]
team_size: 8
stack:
  frontend: [Next.js, TypeScript]
  backend: [Go]
  infra: [AWS]
---

# 大規模 EC サイトのフロント刷新

古い画面を作り直して、表示を速くした

## story

- problem: 表示が遅く、途中で離れる人が多かった
- action: 画像の配信とデータの取り方を見直した
- result: 表示がだいたい4割速くなった

> 金曜の本番リリースは二度としない
`);
  });

  test('空の項目は出さない。社名は、あるときだけ出す', () => {
    const work: Work = {
      id: 'a',
      origin: 'full',
      period: { start: '2024-04' },
      title: '題',
      role: '開発',
      stack: { backend: ['Go'] },
    };
    expect(workSource(work)).toBe(
      '---\nid: a\nperiod: { start: 2024-04 }\nrole: 開発\nstack:\n  backend: [Go]\n---\n\n# 題\n',
    );
    expect(workSource({ ...work, client: '見本商事' })).toContain('\nclient: 見本商事\n');
  });

  test('一覧は、1件を1行で、ファイルへのリンクにする', () => {
    expect(worksSource([WORK])).toContain(
      '- [大規模 EC サイトのフロント刷新](works/ec-renewal.md) 2024-04 → 2025-03 / フロントエンドリード',
    );
  });
});

test('個人開発のソースは、住所を引用符で囲まず、ない項目を出さない', () => {
  const source = projectSource({
    id: 'app',
    origin: 'full',
    name: 'アプリ',
    stack: ['Go'],
    links: { repo: 'https://example.com/a' },
  });
  expect(source).toBe('---\nid: app\nstack: [Go]\nrepo: https://example.com/a\n---\n\n# アプリ\n');
});

const PROFILE: Profile = {
  handle: 'handle',
  fullName: '見本 太郎',
  title: 'エンジニア',
  bio: '紹介',
  aside: '猫が好き',
  avatar: '/images/avatar.png',
  location: '横浜',
  links: [{ label: 'GitHub', url: 'https://example.com/' }],
  skills: [
    { name: 'Go', category: 'backend', level: 2 },
    { name: 'Next.js', category: 'frontend', level: 5, comment: '好き' },
  ],
  hobbies: [{ name: '野球', icon: '/images/hobbies/baseball.png', note: '見る' }],
  learning: [],
  freelanceSince: 2013,
  motd: [],
  learningOrigin: 'full',
};

test('スキルのソースは YAML で、業務経歴から数えた経験を足す', () => {
  expect(skillsSource(toSkillRows(PROFILE.skills, [WORK], '2026-12')))
    .toBe(`# experience と last_used は、works/ の期間から数えています
backend:
  - name: Go
    level: 2
    experience: 1年
    last_used: 2025-03
frontend:
  - name: Next.js
    level: 5
    experience: 1年
    last_used: 2025-03
    comment: 好き
`);
});

test('業務経歴に出てこないスキルは、使っていないと言い切らず、経験の行を出さない', () => {
  const source = skillsSource(toSkillRows(PROFILE.skills, [], '2026-12'));
  expect(source).toContain('  - name: Go\n    level: 2\nfrontend:');
  expect(source).not.toContain('experience: ');
});

describe('自己紹介', () => {
  const CHANGES: Change[] = [
    { date: '2026-12-22', kind: 'feat', summary: '画面を足す' },
    { date: '2026-12-22', kind: 'fix', summary: '直す' },
    { date: '2026-02-06', kind: 'init', summary: '作り始める' },
  ];

  test('似顔絵、氏名、数えた年数、段階の高い技術、趣味を出す', () => {
    const source = readmeSource(PROFILE, [WORK], CHANGES, '2026-12');
    expect(source).toContain('![見本 太郎](/images/avatar.png)');
    expect(source).toContain('**見本 太郎（handle）** / エンジニア');
    expect(source).toContain('- 開発経験: 1年\n- フリーランス: 13年\n- 拠点: 横浜\n');
    expect(source).toContain('- frontend: Next.js\n');
    expect(source).not.toContain('backend: ');
    expect(source).toContain('- **野球**: 見る');
  });

  test('業務経歴は新しい3件だけを出し、1件もなければ、見出しと年数ごと出さない', () => {
    const works = ['a', 'b', 'c', 'd'].map((id) => ({ ...WORK, id }));
    const source = readmeSource(PROFILE, works, CHANGES, '2026-12');
    expect(source).toContain('(works/c.md)');
    expect(source).not.toContain('(works/d.md)');
    const empty = readmeSource(PROFILE, [], CHANGES, '2026-12');
    expect(empty).not.toContain('最近の仕事');
    expect(empty).not.toContain('開発経験');
  });

  test('架空の見本には、一覧でも印を付ける', () => {
    const works = [{ ...WORK, origin: 'sample' as const }];
    const mark = `[${WORK.title}（見本）]`;
    expect(readmeSource(PROFILE, works, CHANGES, '2026-12')).toContain(mark);
    expect(worksSource(works)).toContain(mark);
    expect(
      projectsSource([{ id: 'a', origin: 'sample', name: 'アプリ', stack: [], links: {} }]),
    ).toContain('[アプリ（見本）](projects/a.md)');
  });

  test('更新履歴を、最後に日付ごとに全部並べる', () => {
    expect(
      readmeSource(PROFILE, [], CHANGES, '2026-12').endsWith(
        '## CHANGELOG\n\n### 2026-12-22\n\n- feat: 画面を足す\n- fix: 直す\n\n### 2026-02-06\n\n- init: 作り始める\n',
      ),
    ).toBe(true);
  });
});

test('学習の記録は新しい順に並べ、メモとリンクは、あるときだけ出す', () => {
  const source = learningSource([
    { date: '2026-01-01', topic: '古い', kind: '本' },
    { date: '2026-02-01', topic: '新しい', kind: '本', note: 'メモ', link: 'https://example.com/' },
  ]);
  expect(source.indexOf('新しい')).toBeLessThan(source.lastIndexOf('古い'));
  expect(source).toContain(
    '## 2026-02-01 新しい\n\n- 種類: 本\n- メモ: メモ\n- [リンク](https://example.com/)',
  );
  expect(source.endsWith('## 2026-01-01 古い\n\n- 種類: 本\n')).toBe(true);
});
