// 仕様: SCR-play
import type { OutputLine, Step, TerminalData, Tone } from './lines';
import { soreppoi } from './soreppoi';

/** `_script/` のジョークスクリプト。`source` はエディタに出す見た目で、動くのは `run` のほう */
export type Script = {
  name: string;
  source: string;
  run: (data: TerminalData, random: () => number) => Step[];
};

const say = (after: number, text: string, tone?: Tone): Step => ({
  after,
  line: { kind: 'text', text, tone },
});

/** 1文字ずつ打って、最後に打った行として残す */
function type(text: string, interval: number, wait: number): Step[] {
  const line: OutputLine = { kind: 'input', place: 'container', text };
  return [
    ...Array.from(text, (_, i) => ({
      after: i === 0 ? wait : interval,
      typing: text.slice(0, i + 1),
    })),
    { after: 400, line },
  ];
}

const centerDiv = (): Step[] => {
  const tries: [string, string][] = [
    ['text-align: center;', '[#          ]'],
    ['margin: 0 auto;', '[#          ]'],
    ['width: 100px; margin: 0 auto;', '[   #       ]'],
    ['float: center;', '[#          ]'],
    ['margin-left: 50%;', '[      #    ]'],
    ['margin-left: calc(50% - 0.5em);', '[    #      ]'],
    ['position: absolute; left: 50%;', '           #'],
    ['text-align: center !important;', '[#          ]'],
  ];
  return [
    say(200, 'div を真ん中に置きます'),
    ...tries.map(([css, box]) => say(520, `${box.padEnd(14)}${css}`)),
    say(1400, '[     #     ] display: grid; place-items: center;', 'ok'),
    say(600, '横は真ん中になりました。', 'ok'),
    say(900, '縦は、次の版で対応します。', 'muted'),
  ];
};

const fridayDeploy = (): Step[] => [
  say(200, '現在時刻: 金曜日 17:58'),
  say(500, '✔ テスト         128件 合格', 'ok'),
  say(400, '✔ レビュー       「ちょっと直すだけ」なので省略', 'ok'),
  say(400, '✔ バックアップ   たぶんある', 'ok'),
  say(700, 'デプロイしますか？ [y/N] y'),
  say(700, '本当に？ [y/N] y'),
  say(700, '今日、金曜ですよ？ [y/N] y'),
  say(900, 'このあとの予定は？ [飲みに行く / 朝まで見守る] 飲みに行く'),
  say(900, 'デプロイを中止しました。月曜の 10:00 に入れ直しておきます。', 'error'),
  say(500, 'お疲れさまでした。よい週末を。', 'muted'),
];

const estimate = (): Step[] => [
  say(200, '依頼: 「ボタンの色を変えるだけ」'),
  say(600, ' 0.1h  ボタンの色を変える'),
  say(450, ' 0.5h  どのボタンのことか聞く'),
  say(450, ' 3.0h  ほかのボタンもそろえる'),
  say(450, ' 8.0h  この機会にデザインを見直す'),
  say(450, '16.0h  ダークモードにも対応する'),
  say(450, ' 2.0h  そもそもボタンは要るのか、の会議'),
  say(450, ' 0.1h  やっぱり前の色に戻す'),
  say(800, '合計 29.7h', 'strong'),
  say(900, '「だけ」は、だいたい「だけ」じゃない。', 'ok'),
];

const CAT = [' /\\_/\\', '( o.o )  きなこが来ました', ' > ^ <'].join('\n');

const neko = (): Step[] => [
  say(200, CAT),
  ...type('jjjjjjjjjjjkl;;;;;;;:::::::', 45, 900),
  say(500, 'きなこが、キーボードの上を歩いています。', 'muted'),
  ...type('git commit -m "っっっっっっｐ０"', 60, 900),
  say(200, '[main 3f9c2a1] っっっっっっｐ０'),
  say(60, ' 1 file changed, 128 insertions(+)'),
  say(900, 'どかすと怒るので、このまま出します。', 'muted'),
];

/** ツリーに並べる順 */
export const SCRIPTS: readonly Script[] = [
  {
    name: 'soreppoi.py',
    run: soreppoi,
    source: `#!/usr/bin/env python3
# 取り扱い注意
import time

from underground import vpn

TARGET = "203.0.113.7"  # SilMo 本社 統合基盤
STEPS = ["偵察", "侵入", "権限取得", "データ収集", "持ち出し"]


def hack(target):
    for i, step in enumerate(STEPS, 1):
        print(f"==== [{i}/{len(STEPS)}] {step} ====")
        time.sleep(2.4)
    return "MISSION COMPLETE"


if __name__ == "__main__":
    vpn.connect(["Tokyo", "Reykjavik", "Lagos", "Yokohama"])
    print(hack(TARGET))
`,
  },
  {
    name: 'center_div.py',
    run: centerDiv,
    source: `#!/usr/bin/env python3
# div を真ん中に置く。2008年からの課題
from css import tricks

div = "#"

for trick in tricks:
    if trick.apply(div).is_center():
        print("できた")
        break
else:
    print("table で組みます")
`,
  },
  {
    name: 'estimate.py',
    run: estimate,
    source: `#!/usr/bin/env python3
# 見積もりを出す


def estimate(request):
    hours = 0.1
    while "だけ" in request:
        hours += ask_again(request)
    return hours


print(estimate("ボタンの色を変えるだけ"))
`,
  },
  {
    name: 'friday_deploy.py',
    run: fridayDeploy,
    source: `#!/usr/bin/env python3
# 金曜の夕方に動かさないこと
from datetime import date

FRIDAY = 4


def deploy():
    if date.today().weekday() == FRIDAY:
        raise SystemExit("月曜にしましょう")
    print("どうぞ")
`,
  },
  {
    name: 'neko.py',
    run: neko,
    source: `#!/usr/bin/env python3
# 猫よけ。効いたことはない
from keyboard import block

while True:
    block("きなこ")
`,
  },
];

export const SCRIPT_FOLDER = '_script';

/** ツリーの中での道筋 */
export const scriptFile = (name: string) => `${SCRIPT_FOLDER}/${name}`;

/** 打つコマンド。ツリーで押したときも、これを打ったことにする */
export const scriptCommand = (name: string) => `python ${scriptFile(name)}`;

/** ツリーのファイルがスクリプトなら、その中身 */
export const scriptOf = (file: string) => SCRIPTS.find(({ name }) => file === scriptFile(name));
