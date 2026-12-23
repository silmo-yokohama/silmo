// 仕様: SCR-play
import { baseName } from "../files";
import { EXIT_CLAUDE } from "./claude";
import { ENTER_COMMAND, type Shell, UP_COMMAND } from "./lines";
import { scriptCommand, SCRIPTS } from "./scripts";

/** 今いる所から、コンテナの中のシェルに戻るまでに打つコマンド */
export function wayIn({ place, up }: Shell): string[] {
  if (place === "claude") return [EXIT_CLAUDE];
  if (place === "container") return [];
  return up ? [ENTER_COMMAND] : [UP_COMMAND, ENTER_COMMAND];
}

/**
 * そのコマンドで動かすスクリプトが、もう走っているか。`python3` や `./` で打っても、同じものとみなす
 * @param playing 流しているものの名前
 */
export const isRunning = (command: string, playing: string | undefined) =>
  SCRIPTS.some(
    ({ file }) => scriptCommand(file) === command && baseName(file) === playing,
  );
