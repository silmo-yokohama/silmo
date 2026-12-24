// 仕様: SCR-terminal, SCR-play
import type { Shell } from "./lines";

/** 打つ欄の変わり方から、Enter を押したかを見分ける。キーで見ると、変換を確定する Enter や、Android の変換中の Enter を取り違える */
export const isEnter = (event: object): boolean =>
  "inputType" in event && event.inputType === "insertLineBreak";

/** 貼り付けた文字に入っている改行を取る。カーソルは、取った分だけ前にずらす */
export function oneLine(
  text: string,
  caret: number,
): { text: string; caret: number } {
  const join = (part: string) => part.replace(/[\r\n]/g, "");
  return { text: join(text), caret: join(text.slice(0, caret)).length };
}

/** 打った行を語に分ける。空白はいくつ続いてもよい。動かすときと、候補を出すときの両方で使う */
export const wordsOf = (line: string): string[] => line.trim().split(/\s+/);

/** Ctrl+C を押したときの、画面の様子 */
type Interrupted = {
  /** スクリプトか `claude` の返事が流れているか */
  playing: boolean;
  /** 起動演出か、押したコマンドを打って見せている間も入れて、打てない間か */
  busy: boolean;
  place: Shell["place"];
  draft: string;
  /** ターミナルの外の入力欄に打っているか */
  elsewhere: boolean;
  /** ターミナルを隠しているか、手前に一覧を出しているか。見えない所で、打ちかけの文を消さないように見分ける */
  hidden: boolean;
  /** 押しっぱなしで繰り返されたキーか。止めるつもりが、終わらせてしまわないように見分ける */
  repeated: boolean;
  /** 日本語の変換中か */
  composing: boolean;
  /** 画面の文字を選んでいるか */
  selected: boolean;
  /** 打っている欄で選んでいる範囲。欄の外なら `null`。メールアドレスの欄は、始まりも終わりも `null` になる */
  field: { start: number | null; end: number | null } | null;
};

/** Ctrl+C ですること。流れているものを止める、打ちかけの文を消す、`claude` を終わらせる、の順に当てはめる */
export function interrupt(
  state: Interrupted,
): "stop" | "erase" | "exit" | undefined {
  const { playing, busy, place, draft, field } = state;
  // 選んでいるか分からない欄では、選んでいることにして、写すほうを先にする
  const copying =
    state.selected ||
    (field !== null && (field.start === null || field.start !== field.end));
  if (state.composing || copying) return undefined;
  if (playing) return "stop";
  if (busy || state.elsewhere || state.hidden || state.repeated) {
    return undefined;
  }
  if (place !== "claude") return undefined;
  return draft ? "erase" : "exit";
}

/** ↑↓ で見ている履歴の番号と、見始める前に打ちかけていた文字 */
export type Recalled = { index: number; draft: string };

/** ↑↓ で履歴を動く。最後の ↓ で、打ちかけの文字に戻る。動けなければ `undefined` */
export function recall(
  history: readonly string[],
  recalled: Recalled | undefined,
  draft: string,
  step: 1 | -1,
): { recalled: Recalled | undefined; text: string } | undefined {
  const index = (recalled?.index ?? history.length) + step;
  const started = recalled?.draft ?? draft;
  if (index === history.length) return { recalled: undefined, text: started };
  const found = history[index];
  return found === undefined
    ? undefined
    : { recalled: { index, draft: started }, text: found };
}
