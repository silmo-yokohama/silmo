// 仕様: SCR-settings

/** 設定を見せるファイルの名前。ツリーと `ls` には出さない */
export const SETTINGS_FILE = 'settings.json';

/** ブラウザに残すときの名前 */
export const SETTINGS_KEY = 'silmo:settings';

export type Settings = {
  theme: 'dark' | 'light' | 'monokai' | 'dracula';
  fontSize: 12 | 14 | 16 | 18;
  /** `auto` は、ファイルに書いてあるまま */
  indent: 'auto' | 2 | 4 | 'tab';
  bootAnimation: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  fontSize: 14,
  indent: 'auto',
  bootAnimation: true,
};

type Item<Id extends keyof Settings> = {
  id: Id;
  /** settings.json に書く名前 */
  key: string;
  category: string;
  title: string;
  description: string;
  choices: readonly { value: Settings[Id]; label: string }[];
};
export type SettingItem = { [Id in keyof Settings]: Item<Id> }[keyof Settings];

/** 設定の一覧。画面にも settings.json にも、この順に並べる */
export const SETTING_ITEMS: readonly SettingItem[] = [
  {
    id: 'theme',
    key: 'appearance.theme',
    category: '表示',
    title: '配色テーマ',
    description: '画面全体の色を選びます。',
    // 色は editor.css の `data-theme` にある
    choices: [
      { value: 'dark', label: 'ダーク' },
      { value: 'light', label: 'ライト' },
      { value: 'monokai', label: 'Monokai' },
      { value: 'dracula', label: 'Dracula' },
    ],
  },
  {
    id: 'fontSize',
    key: 'appearance.fontSize',
    category: '表示',
    title: '文字の大きさ',
    description: '本文の文字の大きさ（px）です。ソースとターミナルも一緒に変わります。',
    choices: ([12, 14, 16, 18] as const).map((value) => ({ value, label: String(value) })),
  },
  {
    id: 'indent',
    key: 'editor.indent',
    category: 'エディタ',
    title: 'インデント',
    description: 'ソースの字下げをそろえます。Markdownはそのままです。',
    choices: [
      { value: 'auto', label: 'ファイルのまま' },
      { value: 2, label: 'スペース2つ' },
      { value: 4, label: 'スペース4つ' },
      { value: 'tab', label: 'タブ' },
    ],
  },
  {
    id: 'bootAnimation',
    key: 'terminal.bootAnimation',
    category: 'ターミナル',
    title: '起動演出',
    description: 'サイトを開いたときに、docker composeの起動演出を流します。',
    choices: [
      { value: true, label: 'オン' },
      { value: false, label: 'オフ' },
    ],
  },
];

/** settings.json の形にする。ブラウザに残すのも、ソースに出すのも同じ文にする */
export function settingsSource(settings: Settings): string {
  const entries = SETTING_ITEMS.map(({ id, key }) => [key, settings[id]]);
  return `${JSON.stringify(Object.fromEntries(entries), null, 2)}\n`;
}

/** 残した文を読む。壊れた文や、もうない選択肢は、最初の値に戻す */
export function parseSettings(source: string | null): Settings {
  let saved: unknown;
  try {
    saved = JSON.parse(source ?? '');
  } catch {
    return DEFAULT_SETTINGS;
  }
  if (typeof saved !== 'object' || saved === null) return DEFAULT_SETTINGS;
  const values = new Map(Object.entries(saved));
  const valid = SETTING_ITEMS.flatMap(({ id, key, choices }) =>
    choices.some(({ value }) => value === values.get(key)) ? [[id, values.get(key)]] : [],
  );
  return { ...DEFAULT_SETTINGS, ...Object.fromEntries(valid) };
}

/** 題、説明、選択肢、settings.json の名前のどれかに、打った言葉が全部入っている設定 */
export function searchSettings(query: string): SettingItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return SETTING_ITEMS.filter(({ key, category, title, description, choices }) => {
    const text = [key, category, title, description, ...choices.map(({ label }) => label)]
      .join(' ')
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
