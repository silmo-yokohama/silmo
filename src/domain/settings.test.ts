// 仕様: SCR-settings
import { describe, expect, test } from 'vitest';

import {
  DEFAULT_SETTINGS,
  parseSettings,
  searchSettings,
  SETTING_ITEMS,
  settingsSource,
  type Settings,
} from './settings';

describe('設定を残して読む', () => {
  test('残した設定を、そのまま読める', () => {
    const settings: Settings = {
      theme: 'dracula',
      fontSize: 18,
      indent: 'tab',
      bootAnimation: false,
    };
    expect(parseSettings(settingsSource(settings))).toEqual(settings);
  });

  test.each([null, '', '{', 'null', '[]', '"dark"'])('%j は、最初の値にする', (source) => {
    expect(parseSettings(source)).toEqual(DEFAULT_SETTINGS);
  });

  test('知らない値の項目だけを、最初の値にする', () => {
    const source = JSON.stringify({
      'appearance.theme': 'purple',
      'appearance.fontSize': '18',
      'editor.indent': 4,
    });
    expect(parseSettings(source)).toEqual({ ...DEFAULT_SETTINGS, indent: 4 });
  });

  test('settings.json には、全部の項目を出す', () => {
    expect(JSON.parse(settingsSource(DEFAULT_SETTINGS))).toEqual({
      'appearance.theme': 'dark',
      'appearance.fontSize': 14,
      'editor.indent': 'auto',
      'terminal.bootAnimation': true,
    });
  });
});

test('どの設定も、最初の値が選択肢にある', () => {
  for (const { id, choices } of SETTING_ITEMS) {
    expect(choices.map(({ value }) => value)).toContain(DEFAULT_SETTINGS[id]);
  }
});

describe('設定を探す', () => {
  const found = (query: string) => searchSettings(query).map(({ id }) => id);

  test('何も打たなければ、全部を出す', () => {
    expect(found(' ')).toEqual(['theme', 'fontSize', 'indent', 'bootAnimation']);
  });

  test.each([
    ['配色', ['theme']],
    ['DRACULA', ['theme']],
    ['文字 ターミナル', ['fontSize']],
    ['editor.', ['indent']],
    ['ない設定', []],
  ])('「%s」で %j が残る', (query, ids) => {
    expect(found(query)).toEqual(ids);
  });
});
