// 仕様: SCR-play
import type { SiteFile } from './files';

type Bugfix = {
  name: string;
  /** 切り替えている間だけツリーに増える、バグったファイル */
  files: readonly { file: string; source: string }[];
};

/** 「はじめに」で始まる短い文を、UTF-8 で保存して Shift_JIS で開いたもの */
const MOJIBAKE = `# 縺ｯ縺倥ａ縺ｫ

縺薙�ｮ繝輔ぃ繧､繝ｫ縺ｯ縲∵枚蟄励さ繝ｼ繝峨ｒ髢馴＆縺医※髢九°繧後※縺�縺ｾ縺吶�

隱ｭ繧√※縺�繧九≠縺ｪ縺溘�ｯ縲√°縺ｪ繧翫�ｮ邨碁ｨ楢�縺ｧ縺吶�

- 菫晏ｭ倥☆繧九→縺阪�ｯ UTF-8 縺ｧ
- 邏榊刀縺吶ｋ縺ｨ縺阪ｂ UTF-8 縺ｧ
- 縲梧枚蟄怜喧縺代＠縺ｦ縺ｾ縺吶阪�ｮ繧ｹ繧ｯ繧ｷ繝ｧ縺ｯ縲∵枚蟄怜喧縺代＠縺溘∪縺ｾ騾√ｋ

逶ｴ縺玲婿繧堤衍縺｣縺ｦ縺�繧倶ｺｺ縺ｯ縲√ｂ縺�騾閨ｷ縺励∪縺励◆縲�
`;

const CONFLICT = `# README

<<<<<<< HEAD
フロントエンドが得意です。
=======
フロントエンドも得意です。
<<<<<<< bugfix/merge-conflict
バックエンドも、できます。
=======
バックエンドが、できると言った覚えはありません。
>>>>>>> 3b9c7d1 (とりあえず両方残す)
>>>>>>> e40d6a2 (直したはず)

## 連絡先

<<<<<<< HEAD
<<<<<<< HEAD
フォームからどうぞ。
=======
フォームからどうぞ。
>>>>>>> 90ad4b3 (どこが違うのか分からない)
=======
>>>>>>> 5e7f2c8 (コンフリクト解消)
>>>>>>> 5e7f2c8 (コンフリクト解消 2)
>>>>>>> c2e81fa (もう触らない)
`;

const UNDEFINED = `---
name: undefined
title: [object Object]
experience: NaN年
updated: Invalid Date
---

# こんにちは、undefined さん

{{ greeting }}。[object Object] と申します。

経験は NaN 年、カートの中身は -1 個です。

- null
- undefined
- null のコピー
- function () { [native code] }

次の予定は 1970-01-01 09:00 です。遅れないようにお願いします。

> Uncaught TypeError: Cannot read properties of undefined (reading 'やる気')
>     at monday (calendar.js:9:00)
>     at silmo (README.md:1:1)
`;

const FINAL = `# 最新はこちらではありません。skills_最終_v3.yml を見てください（消しました）
frontend:
  - name: TypeScript
    level: 5
  - name: TypeScript
    level: 4
  - name: ＴｙｐｅＳｃｒｉｐｔ
    level: "５"
any: any
# NO（ノルウェー）と書いたはずでした
country: false
# 22:22 と書いたはずでした
meeting: 1342
# 1.10 と書いたはずでした
version: 1.1
フロント:
      - name: 上と同じ
   level:5
\tここだけタブです
# この下は消すと動かなくなるので消さないこと

`;

/** ダミーのブランチ。main のほかに、いつでも切り替えられる */
export const BUGFIX_BRANCHES: readonly Bugfix[] = [
  { name: 'bugfix/mojibake', files: [{ file: '縺ｯ縺倥ａ縺ｫ.md', source: MOJIBAKE }] },
  {
    name: 'bugfix/merge-conflict',
    files: [{ file: 'README_BACKUP_4127.md', source: CONFLICT }],
  },
  { name: 'bugfix/undefined', files: [{ file: 'undefined.md', source: UNDEFINED }] },
  { name: 'bugfix/final', files: [{ file: 'skills_最終_v2_本当の最終.yml', source: FINAL }] },
];

/** そのブランチだけにあるファイル。住所はないので、開いても住所は変わらない */
export function filesOnlyOn(branch: string): SiteFile[] {
  const files = BUGFIX_BRANCHES.find(({ name }) => name === branch)?.files ?? [];
  return files.map(({ file }) => ({ file, path: null, broken: true as const }));
}
