// 仕様: SCR-legal
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';

import { ContactForm } from './contact/ContactForm';
import { SettingsView } from './layout/SettingsView';
import { Terminal } from './layout/Terminal';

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
  ['問い合わせのフォーム', createElement(ContactForm, { onSend: () => {}, children: null }), 4],
  ['ターミナル', terminal, 1],
  ['設定', createElement(SettingsView), 1],
])('%s の文字を打つ欄には、全部、Clarity に送らない印がある', (_, element, count) => {
  const fields = renderToStaticMarkup(element)
    .match(/<(input|textarea)[^>]*>/g)
    ?.filter((tag) => !tag.includes('type="checkbox"'));
  expect(fields).toHaveLength(count);
  expect(fields?.filter((tag) => !tag.includes('data-private="secret"'))).toEqual([]);
});

test('入力欄の外に打った文字が出る所は、Clarity の記録で伏せる', () => {
  expect(
    renderToStaticMarkup(createElement(ContactForm, { onSend: () => {}, children: null })),
  ).toMatch(new RegExp(`^<div ${MASK}`));
  const markup = renderToStaticMarkup(terminal);
  for (const name of ['terminal-scroll', 'terminal-chips']) {
    expect(markup.match(new RegExp(`<div[^>]*class="${name}"[^>]*>`))?.[0]).toContain(MASK);
  }
});
