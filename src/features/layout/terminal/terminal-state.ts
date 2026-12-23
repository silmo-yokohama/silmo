// 仕様: SCR-terminal, SCR-play
import type { Result } from "@/domain/terminal/commands";
import {
  error,
  muted,
  type OutputLine,
  type Shell,
  type Step,
} from "@/domain/terminal/lines";

import type { PrintedLine, TerminalLine } from "./usePrint";

/** 画面に残す行の上限。打ち続けても、重くならない数にした */
const MAX_LINES = 1000;

export type TerminalState = {
  lines: { id: number; line: TerminalLine }[];
  nextId: number;
  shell: Shell;
  history: string[];
  /** 起動演出を流しているか */
  booting: boolean;
  /** 流しているジョークスクリプトか、`claude` の返事。`rest` は、まだ出していないこま */
  playing: { name: string; rest: readonly Step[] } | null;
  /** 最後に終わったスクリプトの名前。読み上げで伝える */
  played: string | null;
  /** 起動演出か、スクリプトの間に出ようとした行。済んだら出す */
  held: TerminalLine[];
  /** 自動で打っている途中の文字 */
  typing: string;
  /** `claude` が考えている間の言葉 */
  thinking: string;
  /** コマンドで開こうとしているファイル。打った行がもうあるので、`code` の行を足さない */
  opening: string | null;
  /** `cat` で読んでいるファイル。続けて打つと、いくつか並ぶ */
  reading: string[];
};

export const INITIAL_STATE: TerminalState = {
  lines: [],
  nextId: 0,
  shell: { place: "container", up: true },
  history: [],
  booting: true,
  playing: null,
  played: null,
  held: [],
  typing: "",
  thinking: "",
  opening: null,
  reading: [],
};

export type TerminalAction =
  /** 起動演出か、押したコマンドを打つ流れか、スクリプトを、1こま進める */
  | { type: "step"; step: Step }
  /** 起動演出が済んだ。`lines` は、演出で出した行も入れた全部 */
  | { type: "booted"; lines: readonly OutputLine[] }
  /** スクリプトを終わらせる。`stopped` なら途中で止め、違えば、まだ出していない行を全部出す */
  | { type: "played"; stopped?: true }
  /** コマンドを動かした。`target` は、そのとき開いているか、開こうとしているファイル */
  | { type: "ran"; command: string; result: Result; target: string }
  | { type: "reading"; file: string }
  /** 読み終わった。読めなかったときも、`lines` に伝える行を入れて送る */
  | { type: "read"; file: string; lines: readonly TerminalLine[] }
  /** ファイルが開いた。戻る・進むで移ったときも入る */
  | { type: "opened"; file: string }
  | { type: "printed"; lines: readonly PrintedLine[] };

function append(
  state: TerminalState,
  added: readonly TerminalLine[],
): TerminalState {
  const lines = [
    ...state.lines,
    ...added.map((line, i) => ({ id: state.nextId + i, line })),
  ];
  return {
    ...state,
    lines: lines.slice(-MAX_LINES),
    nextId: state.nextId + added.length,
  };
}

/** 行を足す。起動演出とスクリプトの間は、割り込まないように取っておく */
const put = (state: TerminalState, lines: readonly TerminalLine[]) =>
  state.booting || state.playing
    ? { ...state, held: [...state.held, ...lines] }
    : append(state, lines);

function print(
  state: TerminalState,
  printed: readonly PrintedLine[],
): TerminalState {
  // `claude` の入力欄に、シェルのコマンドを送ったようには見せない
  const place =
    state.shell.place === "claude" ? "container" : state.shell.place;
  const lines = printed.map(
    (line): TerminalLine =>
      line.kind === "command"
        ? { kind: "input", place, text: line.text }
        : line,
  );
  return put(state, lines);
}

export function terminalReducer(
  state: TerminalState,
  action: TerminalAction,
): TerminalState {
  switch (action.type) {
    case "step": {
      const { step } = action;
      const { playing } = state;
      const next = playing
        ? { ...state, playing: { ...playing, rest: playing.rest.slice(1) } }
        : state;
      if ("typing" in step) return { ...next, typing: step.typing };
      if ("thinking" in step) return { ...next, thinking: step.thinking };
      return append({ ...next, typing: "", thinking: "" }, [step.line]);
    }
    case "played": {
      const { playing, shell, played, held } = state;
      if (!playing) return state;
      const inClaude = shell.place === "claude";
      const last = action.stopped
        ? [muted("^C"), ...(inClaude ? [] : [error("KeyboardInterrupt")])]
        : playing.rest.flatMap((step) => ("line" in step ? [step.line] : []));
      return append(
        {
          ...state,
          playing: null,
          // `claude` の返事は、行ごとに読み上げる
          played: inClaude ? played : playing.name,
          typing: "",
          thinking: "",
          held: [],
        },
        [...last, ...held],
      );
    }
    case "booted":
      // 番号を最初から振り直す。もう出ている行は同じ番号になるので、作り直されず、読み上げもされない
      return append(
        {
          ...state,
          booting: false,
          typing: "",
          lines: [],
          nextId: 0,
          held: [],
        },
        [...action.lines, ...state.held],
      );
    case "ran": {
      const { command, result, target } = action;
      const { shell, history } = state;
      // `claude` に送った文は、シェルのコマンドではない
      const recorded = shell.place !== "claude" && command !== "";
      const next: TerminalState = {
        ...state,
        typing: "",
        playing: result.play
          ? { name: result.play.name, rest: result.play.steps }
          : null,
        shell: { ...shell, ...result.shell },
        history:
          recorded && command !== history.at(-1)
            ? [...history, command]
            : history,
        // もう開いているファイルは「開いた」が来ないので、覚えておくと、次に開いた行が消える
        opening: result.open && result.open !== target ? result.open : null,
      };
      if (result.clear) return { ...next, lines: [] };
      return append(next, [
        { kind: "input", place: shell.place, text: command },
        ...result.lines,
      ]);
    }
    case "reading":
      return { ...state, reading: [...state.reading, action.file] };
    case "read":
      return put(
        {
          ...state,
          // 同じファイルを続けて読んでいたら、1つだけ外す
          reading: state.reading.filter(
            (_, i, all) => i !== all.indexOf(action.file),
          ),
        },
        action.lines,
      );
    case "opened": {
      // 打って見せている途中のコマンドは、ここで取りやめになる
      const typing = state.booting || state.playing ? state.typing : "";
      const next = { ...state, opening: null, typing };
      if (state.opening === action.file || state.shell.place === "claude") {
        return next;
      }
      return print(next, [{ kind: "command", text: `code ${action.file}` }]);
    }
    case "printed":
      return print(state, action.lines);
  }
}
