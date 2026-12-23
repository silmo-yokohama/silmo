// 仕様: SCR-common

/** ターミナルの高さを決めるときに見る、画面の今の大きさ（px） */
type Room = {
  /** 打つ行と候補の1段が見える、いちばん低い高さ */
  least: number;
  /** エディタ（タブ、本文、ターミナル）の高さ */
  editor: number;
  /** そのうち、本文とターミナルで分け合える高さ */
  shared: number;
  /** ブラウザの標準の文字の大きさ。変えていなければ16 */
  rootFont: number;
};

export type HeightRange = { min: number; max: number };

/** 本文に残す高さを、標準の文字の何倍にするか。いつもは128px になる。frame.css の .editor-pane と同じ */
const BODY_FONTS = 8;

/** ターミナルの高さを動かせる範囲。低い画面では、打つ行より本文を残すほうを先にする */
export function terminalHeightRange(room: Room): HeightRange {
  const { least, editor, shared, rootFont } = room;
  const body = Math.min(BODY_FONTS * rootFont, editor / 2);
  const max = Math.max(0, Math.round(shared - body));
  return { min: Math.min(max, Math.round(least)), max };
}

/** 動かした先の高さを、範囲に収める */
export const limitTerminalHeight = (
  height: number,
  { min, max }: HeightRange,
) => Math.round(Math.max(min, Math.min(max, height)));
