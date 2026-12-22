// 仕様: SCR-play
import { expect, test } from 'vitest';

import { getProfile } from '@/data/profile';

import { composeSource, packageSource } from './repository-files';
import { text, upLines } from './terminal/lines';

test('package.json は、スキルを dependencies に並べ、版に経験年数を使う', () => {
  const skills = [
    { name: 'Next.js', category: 'frontend', level: 5 },
    { name: 'Git / GitHub', category: 'tools', level: 5 },
    { name: 'Go', category: 'backend', level: 2 },
  ];
  expect(JSON.parse(packageSource({ skills }, 16))).toMatchObject({
    name: 'silmo',
    version: '16.0.0',
    dependencies: { 'next.js': '^5.0.0', 'git-github': '^5.0.0', go: '2.0.0-beta' },
  });
});

test('スキルの名前は、英数字だけを残しても別の部品の名前に化けない', async () => {
  const { skills } = await getProfile();
  const names = Object.keys(JSON.parse(packageSource({ skills }, 16)).dependencies);
  expect(names).toHaveLength(skills.length);
  // 日本語の入った名前は、PACKAGE_NAMES で決める。決め忘れると `ai` のような切れ端になる
  expect(names).toContain('ai-code-review');
  expect(names).not.toContain('ai');
});

test('compose.yaml の名前は、起動演出に出る名前と合う', () => {
  const source = composeSource('1.0.0');
  const [project] = /(?<=^name: ).+/m.exec(source) ?? [];
  const [volume] = /(?<=^volumes:\n(?: +#.*\n)*  )\w+/m.exec(source) ?? [];
  const [container] = /(?<=container_name: ).+/.exec(source) ?? [];
  expect(upLines()).toEqual([
    text('[+] Running 3/3', 'muted'),
    text(` ✔ Network ${project}_default   Created`, 'ok'),
    text(` ✔ Volume  ${project}_${volume}    Created`, 'ok'),
    text(` ✔ Container ${container}         Started`, 'ok'),
  ]);
});
