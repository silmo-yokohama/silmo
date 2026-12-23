// 仕様: SCR-legal
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';

import { ContactForm } from '@/features/contact/ContactForm';
import { SettingsView } from '@/features/layout/SettingsView';
import { Terminal } from '@/features/layout/Terminal';

const contact = createElement(ContactForm, { onSend: () => {} } as never);
const MASK = 'data-clarity-mask="true"';
const terminal = createElement(Terminal, {
  ref: null,
  data: { files: [], works: [], projects: [], changes: [], branch: 'main' } as never,
  motd: [''],
  current: 'README.md',
  loading: null,
  offline: false,
  failure: null,
  bootAnimation: false,
  readSource: async () => '',
  onOpen: () => {},
  onSwitchBranch: () => {},
});

test.each([
  ['問い合わせのフォーム', contact, 5],
  ['ターミナル', terminal, 1],
  ['設定を探す所', createElement(SettingsView), 1],
])('%s の文字を打つ欄には、全部、Clarity に送らない印がある', (_, element, count) => {
  const fields = renderToStaticMarkup(element)
    .match(/<(input|select|textarea)[^>]*>/g)
    // 設定の選択肢は決まった中から選ぶだけなので、印は要らない
    ?.filter((tag) => !tag.includes('type="checkbox"') && !tag.includes('-note"'));
  expect(fields).toHaveLength(count);
  expect(fields?.filter((tag) => !tag.includes('data-private="secret"'))).toEqual([]);
});

test('入力欄の外に打った文字が出る所は、Clarity の記録で伏せる', () => {
  expect(renderToStaticMarkup(contact)).toMatch(new RegExp(`^<div ${MASK}`));
  const markup = renderToStaticMarkup(terminal);
  for (const name of ['terminal-scroll', 'terminal-chips']) {
    expect(markup.match(new RegExp(`<div[^>]*class="${name}"[^>]*>`))?.[0]).toContain(MASK);
  }
});
