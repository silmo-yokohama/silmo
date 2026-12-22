// 仕様: SCR-settings, OVW-quality
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, test } from 'vitest';

import { SETTING_ITEMS } from '@/domain/settings';
import { SHARE_COLORS } from '@/features/share/ShareImage';

const css = readFileSync(fileURLToPath(new URL('./editor.css', import.meta.url)), 'utf8');

/** 波括弧の中の `--color-*` を読む */
function readColors(start: string): Record<string, string> {
  const from = css.indexOf(start);
  if (from < 0) throw new Error(`${start} が editor.css にありません`);
  const block = css.slice(from, css.indexOf('}', from));
  return Object.fromEntries(
    [...block.matchAll(/--color-([\w-]+): (#[0-9a-f]{6}(?:[0-9a-f]{2})?);/g)].map(
      ([, name, value]) => [name, value],
    ),
  );
}

function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(color.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** エラーのある行の背景。`.code-line[data-problem]` の `color-mix` と同じ割合で混ぜる */
const PROBLEM_SHARE = Number(
  /\.code-line\[data-problem\] \{\s*background: color-mix\(in srgb, var\(--problem\) (\d+)%/.exec(
    css,
  )?.[1],
);
if (!(PROBLEM_SHARE > 0)) throw new Error('エラーのある行の背景の割合を読めません');

function mix(color: string, background: string): string {
  const channels = [1, 3, 5].map((at) => {
    const [a, b] = [color, background].map((value) => parseInt(value.slice(at, at + 2), 16));
    return Math.round((a * PROBLEM_SHARE + b * (100 - PROBLEM_SHARE)) / 100);
  });
  return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** 文字の色と、それが載る背景。`error-line` と `warning-line` は、エラーのある行の背景 */
const PAIRS: [string[], string[]][] = [
  [
    ['ink', 'bright', 'muted', 'link'],
    ['editor', 'panel', 'hover'],
  ],
  [
    ['ink', 'bright'],
    ['selected', 'field', 'chip', 'code'],
  ],
  [['muted'], ['field', 'input']],
  [['ink'], ['input']],
  [['folder', 'file-md', 'file-yml', 'file-py', 'file-ts', 'file-docker'], ['panel']],
  [
    ['term-ok', 'term-path', 'term-error', 'term-warning'],
    ['editor', 'panel'],
  ],
  // ソースは、`cat` でターミナルにも出る
  [
    ['tok-key', 'tok-string', 'tok-number', 'tok-comment', 'tok-heading', 'line-number'],
    ['editor', 'panel', 'error-line', 'warning-line'],
  ],
  [['ink', 'term-error'], ['error-line']],
  [['ink', 'term-warning'], ['warning-line']],
  [['button-ink'], ['button']],
  [['note-ink'], ['note', 'editor']],
];

const base = readColors('@theme {');
const themes = SETTING_ITEMS.flatMap(({ id, choices }) =>
  id === 'theme' ? choices.map(({ value }) => value) : [],
);

test('共有用の画像の色は、ダークの色と同じ', () => {
  expect(base).toMatchObject(SHARE_COLORS);
});

describe.each(themes)('配色テーマ %s', (theme) => {
  const colors = theme === 'dark' ? base : readColors(`[data-theme='${theme}'] {`);

  test('全部の色を決めている', () => {
    expect(Object.keys(colors).sort()).toEqual(Object.keys(base).sort());
  });

  const surfaces: Record<string, string> = {
    ...colors,
    'error-line': mix(colors['term-error'], colors.editor),
    'warning-line': mix(colors['term-warning'], colors.editor),
  };

  test('文字の色と背景のコントラストが、AA（4.5）に届く', () => {
    const low = PAIRS.flatMap(([texts, backgrounds]) =>
      texts.flatMap((text) =>
        backgrounds
          .map((background) => ({
            pair: `${text} / ${background}`,
            ratio: contrast(colors[text], surfaces[background]),
          }))
          .filter(({ ratio }) => ratio < 4.5),
      ),
    );
    expect(low).toEqual([]);
  });
});
