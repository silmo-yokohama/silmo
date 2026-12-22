// 仕様: SCR-play
import { kinako, typingSteps, type Step, type TerminalData, type Tone } from './lines';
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

/** 猫が打つ文字 */
const type = (text: string, interval: number, wait: number) =>
  typingSteps(text, { place: 'container', wait, interval, enterWait: 400 });

const CAT = kinako('', '  きなこが来ました');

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

TARGET = "203.0.113.7"  # SilMo本社 統合基盤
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
