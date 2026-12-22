// 仕様: SCR-settings
import { describe, expect, test } from 'vitest';

import { reindent } from './indent';

const YAML = `services:
  silmo:
    ports:
      - name: web
        port: 443
      - name: db

volumes:
  career:
`;

describe('字下げをそろえる', () => {
  test('ファイルのままなら、何も変えない', () => {
    expect(reindent(YAML, 'auto')).toBe(YAML);
  });

  test('2つの字下げのファイルは、2つを選んでも変わらない', () => {
    expect(reindent(YAML, 2)).toBe(YAML);
  });

  test('4つに広げても、`- ` の後ろの項目は縦にそろう', () => {
    expect(reindent(YAML, 4)).toBe(`services:
    silmo:
        ports:
            - name: web
              port: 443
            - name: db

volumes:
    career:
`);
  });

  test('タブにする', () => {
    expect(reindent('a:\n  b:\n    c: 1\n', 'tab')).toBe('a:\n\tb:\n\t\tc: 1\n');
  });

  test('4つの字下げを、2つに縮める', () => {
    expect(reindent('def f():\n    if a:\n        b()\n    c()\n', 2)).toBe(
      'def f():\n  if a:\n    b()\n  c()\n',
    );
  });
});
