// 仕様: SCR-common, SCR-settings

/** ターミナルの高さを決めるときに見る、画面の今の大きさ（px） */
type Room = {
  /** 打つ行と候補の1件が見える、いちばん低い高さ */
  least: number;
  /** エディタ（タブ、本文、ターミナル）の高さ */
  editor: number;
  /** そのうち、本文とターミナルで分け合える高さ */
  shared: number;
  /** ブラウザの標準の文字の大きさ。変えていなければ16 */
  rootFont: number;
};

export type HeightRange = { min: number; max: number };

/**
 * 画面で測るまでの間、読み上げに伝える高さ（px）。`value` は PC の最初の高さ。
 * `min` は、文字が標準の大きさのときの、見出し、打つ行、候補の見出しと1件、余白と、上の線を足したもの。
 * `max` は、よくある PC の窓に合わせた仮の値で、CSS の寸法ではない
 */
export const INITIAL_TERMINAL_HEIGHT = { value: 300, min: 114, max: 640 };

/** 本文に残す高さ。標準の文字の何倍か（いつもは128px になる）と、エディタの高さのどれだけかの、低いほう */
export const BODY_HEIGHT = { fonts: 8, share: 0.5 };

/**
 * 打つ行と候補の1件が見える、いちばん低い高さ。
 * 文字を大きくした直後は、部品が箱からはみ出している。部品の今の高さは使わず、箱の外の分に、部品のいちばん低い高さを足す
 */
export const leastTerminalHeight = (now: {
  /** パネルの今の高さ */
  panel: number;
  /** そのうち、見出しとつまみを除いた、ターミナルの箱の今の高さ */
  terminal: number;
  /** 箱の中の部品（出力と、演出を止めるボタン）の、いちばん低い高さ */
  parts: readonly number[];
}): number =>
  now.parts.reduce((sum, part) => sum + part, now.panel - now.terminal);

/** ターミナルの高さを動かせる範囲。低い画面では、打つ行より本文を残すほうを先にする */
export function terminalHeightRange(room: Room): HeightRange {
  const { least, editor, shared, rootFont } = room;
  const body = Math.min(
    BODY_HEIGHT.fonts * rootFont,
    BODY_HEIGHT.share * editor,
  );
  const max = Math.max(0, Math.round(shared - body));
  return { min: Math.min(max, Math.round(least)), max };
}

/** 動かした先の高さを、範囲に収める */
export const limitTerminalHeight = (
  height: number,
  { min, max }: HeightRange,
) => Math.round(Math.max(min, Math.min(max, height)));
