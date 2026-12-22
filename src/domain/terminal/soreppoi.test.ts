// 仕様: SCR-play
import { describe, expect, test } from 'vitest';

import type { TerminalData } from './lines';
import { soreppoi } from './soreppoi';

const works = Array.from({ length: 11 }, (_, i) => ({
  id: `work-${i}`,
  origin: 'full' as const,
  title: `仕事${i}`,
  role: '開発',
  period: { start: '2024-04' } as const,
}));
const data: TerminalData = {
  files: [],
  works,
  projects: [],
  profile: { handle: 'silmo', title: 'エンジニア' },
  years: 7,
  freelanceYears: 5,
  build: { version: '1', framework: '', branch: 'main', commit: '', deployedAt: '2026-12-20' },
  branch: 'main',
};

describe('soreppoi.py', () => {
  const steps = soreppoi(data, () => 0.5);
  const lines = steps.flatMap((step) => ('line' in step ? [step.line] : []));
  const text = lines.map((line) => ('text' in line ? line.text : '')).join('\n');

  test('約200行を、12秒ほどで流す', () => {
    const seconds = steps.reduce((sum, { after }) => sum + after, 0) / 1000;
    expect(lines.length).toBeGreaterThan(170);
    expect(lines.length).toBeLessThan(230);
    expect(seconds).toBeGreaterThan(10);
    expect(seconds).toBeLessThan(15);
  });

  test('番地は、文書用に取ってあるものだけを使う', () => {
    const addresses = text.match(/\b\d{1,3}(\.\d{1,3}){3}\b/g) ?? [];
    expect(addresses.length).toBeGreaterThan(0);
    for (const address of addresses) expect(address).toMatch(/^(203\.0\.113|198\.51\.100)\./);
  });

  test('管理者の権限、データベース、ログの消去は失敗し、最後に経歴だけを出す', () => {
    expect(text).toContain('/etc/shadow: Permission denied');
    expect(text).toContain('Access denied for user');
    expect(text).toContain('cannot remove /var/log/auth.log');
    expect(lines.slice(-4)).toMatchObject([
      { command: 'code README.md' },
      { command: 'works', text: 'works/（業務経歴 11件）' },
      { command: 'code skills.yml' },
      { command: 'sheet' },
    ]);
  });
});
