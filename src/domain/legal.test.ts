// 仕様: SCR-legal, SCR-common
import { expect, test } from 'vitest';

import { PRIVACY_SOURCE, TERMS_SOURCE } from './legal';

test.each([
  ['PRIVACY.md', PRIVACY_SOURCE],
  ['TERMS.md', TERMS_SOURCE],
])('%s の英字と日本語の間に、半角の空白がない', (_, source) => {
  const text = source.replace(/^#+ /gm, '');
  const japanese = '[\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Han}ー]';
  expect(text.match(new RegExp(`.{0,5}(?:${japanese} | ${japanese}).{0,5}`, 'gu'))).toBeNull();
});
