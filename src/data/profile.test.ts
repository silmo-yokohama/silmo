// 仕様: SCR-readme, SCR-play, OVW-promises
import { expect, test } from 'vitest';

import { packageSource } from '@/domain/repository-files';

import { getProfile } from './profile';

test('スキルの名前は重ならず、段階は1〜5に収まる', async () => {
  const { skills } = await getProfile();
  expect(new Set(skills.map(({ name }) => name)).size).toBe(skills.length);
  expect(skills.every(({ level }) => level >= 1 && level <= 5)).toBe(true);
});

test('生年月日を持たない', async () => {
  expect(JSON.stringify(await getProfile())).not.toMatch(/birth|生年月日|\d{4}-\d{2}-\d{2}T?/);
});

test('スキルの名前は、英数字だけを残しても別の部品の名前に化けない', async () => {
  const { skills } = await getProfile();
  const names = Object.keys(JSON.parse(packageSource({ skills }, 16)).dependencies);
  expect(names).toHaveLength(skills.length);
  // 日本語の入った名前は、PACKAGE_NAMES で決める。決め忘れると `ai` のような切れ端になる
  expect(names).toContain('ai-code-review');
  expect(names).not.toContain('ai');
});
