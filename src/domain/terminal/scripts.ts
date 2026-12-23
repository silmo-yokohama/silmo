// 仕様: SCR-play
// 設計: ARC-layers
import { FILES, type PlayFileName } from "../files";
import {
  kinako,
  text as toLine,
  typingSteps,
  type Step,
  type TerminalData,
  type Tone,
} from "./lines";
import { ROUTE, soreppoi, STAGES, TARGET, TARGET_NAME } from "./soreppoi";

/** ジョークスクリプト。`source` はエディタに出す見た目で、動くのは `run` のほう */
type Script = {
  file: PlayFileName;
  source: string;
  run: (data: TerminalData, random: () => number) => Step[];
};

const say = (after: number, text: string, tone?: Tone): Step => ({
  after,
  line: toLine(text, tone),
});

/** 猫が打つ文字 */
const type = (text: string, interval: number, wait: number) =>
  typingSteps(text, { place: "container", wait, interval, enterWait: 400 });

const CAT = kinako("", "  きなこが来ました");

const neko = (): Step[] => [
  say(200, CAT),
  ...type("jjjjjjjjjjjkl;;;;;;;:::::::", 45, 900),
  say(500, "きなこが、キーボードの上を歩いています。", "muted"),
  ...type('git commit -m "っっっっっっｐ０"', 60, 900),
  say(200, "[main 3f9c2a1] っっっっっっｐ０"),
  say(60, " 1 file changed, 128 insertions(+)"),
  say(900, "どかすと怒るので、このまま出します。", "muted"),
];

const toPythonList = (items: readonly string[]) =>
  `[${items.map((item) => `"${item}"`).join(", ")}]`;

export const SCRIPTS: readonly Script[] = [
  {
    file: FILES.soreppoi,
    run: soreppoi,
    source: `#!/usr/bin/env python3
# 取り扱い注意
import time

from underground import vpn

TARGET = "${TARGET}"  # ${TARGET_NAME}
STEPS = ${toPythonList(STAGES)}


def hack(target):
    for i, step in enumerate(STEPS, 1):
        print(f"==== [{i}/{len(STEPS)}] {step} ====")
        time.sleep(2.4)
    return "MISSION COMPLETE"


if __name__ == "__main__":
    vpn.connect(${toPythonList(ROUTE)})
    print(hack(TARGET))
`,
  },
  {
    file: FILES.neko,
    run: neko,
    source: `#!/usr/bin/env python3
# 猫よけ。効いたことはない
from keyboard import block

while True:
    block("きなこ")
`,
  },
];

/** 打つコマンド。ツリーで押したときも、これを打ったことにする */
export const scriptCommand = (file: string) => `python ${file}`;

/** ツリーのファイルがスクリプトなら、その中身 */
export const scriptOf = (file: string) =>
  SCRIPTS.find((script) => script.file === file);
