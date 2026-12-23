// 仕様: SCR-settings
// 設計: ARC-pages

/** 色は colors.css の `data-theme` にある */
export const THEME_CHOICES = [
  { value: "dark", label: "ダーク" },
  { value: "light", label: "ライト" },
  { value: "monokai", label: "Monokai" },
  { value: "dracula", label: "Dracula" },
] as const;

export const FONT_SIZES = [12, 14, 16, 18] as const;

const INDENT_CHOICES = [
  { value: "auto", label: "ファイルのまま" },
  { value: 2, label: "スペース2つ" },
  { value: 4, label: "スペース4つ" },
  { value: "tab", label: "タブ" },
] as const;

/** 値の型は、上の選択肢から作る。片方だけに足して、選べない値ができないようにする */
export type Settings = {
  theme: (typeof THEME_CHOICES)[number]["value"];
  fontSize: (typeof FONT_SIZES)[number];
  indent: (typeof INDENT_CHOICES)[number]["value"];
  bootAnimation: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  fontSize: 14,
  indent: "auto",
  bootAnimation: true,
};

/** settings.json に書く名前 */
export const SETTING_NAMES: Record<keyof Settings, string> = {
  theme: "appearance.theme",
  fontSize: "appearance.fontSize",
  indent: "editor.indent",
  bootAnimation: "terminal.bootAnimation",
};

export type SettingItemOf<Id extends keyof Settings> = {
  id: Id;
  category: string;
  title: string;
  description: string;
  choices: readonly { value: Settings[Id]; label: string }[];
};
export type SettingItem = {
  [Id in keyof Settings]: SettingItemOf<Id>;
}[keyof Settings];

/** 設定の一覧。画面にも settings.json にも、この順に並べる */
export const SETTING_ITEMS: readonly SettingItem[] = [
  {
    id: "theme",
    category: "表示",
    title: "配色テーマ",
    description: "画面全体の色を選びます。",
    choices: THEME_CHOICES,
  },
  {
    id: "fontSize",
    category: "表示",
    title: "文字の大きさ",
    description:
      "本文の文字の大きさ（px）です。ソースとターミナルも一緒に変わります。",
    choices: FONT_SIZES.map((value) => ({
      value,
      label: String(value),
    })),
  },
  {
    id: "indent",
    category: "エディタ",
    title: "インデント",
    description: "ソースの字下げをそろえます。Markdownはそのままです。",
    choices: INDENT_CHOICES,
  },
  {
    id: "bootAnimation",
    category: "ターミナル",
    title: "起動演出",
    description: "サイトを開いたときに、docker compose の起動演出を流します。",
    choices: [
      { value: true, label: "オン" },
      { value: false, label: "オフ" },
    ],
  },
];

/** settings.json の形にする。ブラウザに残すのも、ソースに出すのも同じ文にする */
export function settingsSource(settings: Settings): string {
  const entries = SETTING_ITEMS.map(({ id }) => [
    SETTING_NAMES[id],
    settings[id],
  ]);
  return `${JSON.stringify(Object.fromEntries(entries), null, 2)}\n`;
}

/** 選んだ文字の大きさを、最初の大きさに対する倍率にする。CSS の `--text-zoom` に入れる */
export const textZoom = (fontSize: number) =>
  fontSize / DEFAULT_SETTINGS.fontSize;

/** 画面の欄の値は文字で届くので、選択肢の値に戻す。選択肢になければ `undefined` */
export const choiceOf = <Id extends keyof Settings>(
  { choices }: SettingItemOf<Id>,
  text: string,
): Settings[Id] | undefined =>
  choices.find(({ value }) => String(value) === text)?.value;

/** 残した文を読む。壊れた文や、もうない選択肢は、最初の値に戻す */
export function parseSettings(source: string | null): Settings {
  let file: unknown;
  try {
    file = JSON.parse(source ?? "");
  } catch {
    return DEFAULT_SETTINGS;
  }
  if (typeof file !== "object" || file === null) return DEFAULT_SETTINGS;
  const values = new Map(Object.entries(file));
  const valid = SETTING_ITEMS.flatMap(({ id, choices }) => {
    const saved = values.get(SETTING_NAMES[id]);
    return choices.some(({ value }) => value === saved) ? [[id, saved]] : [];
  });
  return { ...DEFAULT_SETTINGS, ...Object.fromEntries(valid) };
}

/** 全角と半角、大文字と小文字の違いをなくす */
const fold = (text: string) => text.normalize("NFKC").toLowerCase();

/** 分類、題、説明、選択肢、settings.json の名前を合わせた文に、打った言葉が全部入っている設定 */
export function searchSettings(query: string): SettingItem[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  return SETTING_ITEMS.filter(
    ({ id, category, title, description, choices }) => {
      const text = fold(
        [
          SETTING_NAMES[id],
          category,
          title,
          description,
          ...choices.map(({ label }) => label),
        ].join(" "),
      );
      return words.every((word) => text.includes(word));
    },
  );
}

/** 探した結果を伝える文。何も打っていなければ、何も伝えない */
export function searchStatus(query: string, found: number): string {
  if (!query.trim()) return "";
  return found > 0 ? `${found}件の設定` : "当てはまる設定はありません。";
}
