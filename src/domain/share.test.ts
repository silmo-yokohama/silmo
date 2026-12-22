// 仕様: OVW-quality
import { describe, expect, test } from 'vitest';

import type { Project } from './project';
import { projectCard, projectDescription, workCard, workDescription } from './share';
import type { Work } from './work';

const work: Work = {
  id: 'a',
  origin: 'partial',
  title: '題',
  role: '開発',
  period: { start: '2024-04' },
  stack: { backend: ['Go'], frontend: ['React', 'Next.js', 'Vue.js', 'Nuxt', 'TypeScript'] },
};
const project: Project = { id: 'b', origin: 'partial', name: '名前', stack: [], links: {} };

describe('共有用の画像の中身', () => {
  test('業務経歴は、期間、役割、技術を5つまで並べる', () => {
    expect(workCard(work)).toEqual({
      file: 'works/a.md',
      heading: '題',
      facts: [
        ['period', '2024-04 → 現在'],
        ['role', '開発'],
        ['stack', 'React、Next.js、Vue.js、Nuxt、TypeScript'],
      ],
    });
  });

  test('社名の項目は、画像にも説明にも使わない', () => {
    const named = { ...work, client: '見本商事' };
    expect(JSON.stringify([workCard(named), workDescription(named)])).not.toContain('見本商事');
  });

  test('架空の見本には、印を付ける', () => {
    expect(workCard({ ...work, origin: 'sample' }).heading).toBe('題（見本）');
    expect(projectCard({ ...project, origin: 'sample' }).heading).toBe('名前（見本）');
  });

  test('絵文字は外す。外のサイトへ絵を取りに行かせないため', () => {
    for (const emoji of ['🚀', '✌️', '🇯🇵', '👍🏽', '👨‍👩‍👧', '🏴󠁧󠁢󠁥󠁮󠁧󠁿']) {
      expect(workCard({ ...work, title: `題${emoji}1` }).heading, emoji).toBe('題1');
    }
    expect(workCard({ ...work, title: '題1️⃣' }).heading).toBe('題1');
    expect(workCard({ ...work, role: '開発🚀' }).facts).toContainEqual(['role', '開発']);
  });

  test('中身のない行は出さない', () => {
    expect(workCard({ ...work, role: '', stack: {} }).facts.map(([name]) => name)).toEqual([
      'period',
    ]);
    expect(projectCard(project).facts).toEqual([]);
  });
});

describe('検索の結果に出す説明', () => {
  test('要約があれば、そのまま使う', () => {
    expect(workDescription({ ...work, summary: '要約。' })).toBe('要約。');
    expect(projectDescription({ ...project, summary: '要約。' })).toBe('要約。');
  });

  test('要約がなければ、分かっていることだけで組み立てる', () => {
    expect(workDescription({ ...work, stack: { backend: ['Go'] } })).toBe(
      '題の業務経歴。役割は開発。使った技術はGo。',
    );
    expect(projectDescription(project)).toBe('個人開発の名前。');
  });
});
