// 仕様: SCR-readme, OVW-promises
import { expect, test } from 'vitest';

import { PROFILE } from '@/lib/constants';

import { getProfile } from './profile';

test('スキルの名前は重ならず、段階は1〜5に収まる', async () => {
  const { skills } = await getProfile();
  expect(new Set(skills.map(({ name }) => name)).size).toBe(skills.length);
  expect(skills.every(({ level }) => level >= 1 && level <= 5)).toBe(true);
});

test('生年月日は渡さない', async () => {
  expect(JSON.stringify(await getProfile())).not.toContain(PROFILE.birthday);
});
