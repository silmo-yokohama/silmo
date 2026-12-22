// 仕様: SCR-work, SCR-project, OVW-promises
import { describe, expect, test } from 'vitest';

import {
  CAREER_FIELDS,
  splitTechnologies,
  toProject,
  toSummary,
  toWork,
  type CareerContent,
} from './convert';

const CAREER: CareerContent = {
  id: 'abc123',
  title: '見本の開発',
  description: '<p>見本のサイトを作った。2文目。</p><ul><li>項目</li></ul>',
  start: '2024-08-31T15:00:00.000Z',
  period: '2025-03-30T15:00:00.000Z',
  role: '開発',
  technologies: 'Nuxt3, Nuxt4, Go, AWS, Figma',
  teamSize: '4名',
  isProduction: false,
};

describe('業務経歴', () => {
  test('今の項目を、画面で使う形に直す', () => {
    expect(toWork(CAREER)).toEqual({
      id: 'abc123',
      origin: 'partial',
      title: '見本の開発',
      period: { start: '2024-09', end: '2025-03' },
      role: '開発',
      contract: '常駐',
      teamSize: 4,
      stack: { frontend: ['Nuxt'], backend: ['Go'], infra: ['AWS'], tools: ['Figma'] },
      summary: '見本のサイトを作った。',
    });
  });

  test('終わりがなければ進行中になり、幅のある人数は出さない', () => {
    const work = toWork({ ...CAREER, period: undefined, teamSize: '6〜10名', isProduction: true });
    expect(work.period.end).toBeUndefined();
    expect(work.teamSize).toBeUndefined();
    expect(work.contract).toBe('受託');
  });

  test('掲載の許可が分からない社名は、読みに行かない', () => {
    expect(CAREER_FIELDS).not.toContain('companyName');
  });
});

describe('個人開発', () => {
  test('今の項目を直し、http と https のほかはリンクにしない', () => {
    const project = toProject({
      id: 'a',
      title: '見本',
      technologies: 'React',
      githubUrl: 'https://example.com/',
      siteUrl: 'javascript:alert(1)',
      purpose: ['学習'],
    });
    expect(project).toMatchObject({
      name: '見本',
      stack: ['React'],
      purpose: '学習',
      links: { repo: 'https://example.com/', site: undefined },
    });
  });
});

test('技術名は、書き方をそろえて重なりを消す', () => {
  expect(splitTechnologies(' Vue3 , Vue、 Go,')).toEqual(['Vue.js', 'Go']);
  expect(splitTechnologies()).toEqual([]);
});

test('要約は、本文の最初の1文だけを文字にする。空なら出さない', () => {
  expect(toSummary('<h2 id="a">概要</h2><p>中身</p>')).toBe('中身');
  expect(toSummary('<h2>概要</h2>')).toBeUndefined();
  expect(toSummary('<p>A &amp; B &lt;b&gt;</p>')).toBe('A & B <b>');
  expect(toSummary('<p></p>')).toBeUndefined();
  expect(toSummary(`<p>${'あ'.repeat(200)}</p>`)).toBe(`${'あ'.repeat(120)}…`);
});
