// 仕様: 全体
import type { CSSProperties } from "react";

export type EntryIconSource = {
  src: string;
  /** 切り取る正方形の、左上の点の位置と、1辺の点の数 */
  x: number;
  y: number;
  size: number;
};

type Props = EntryIconSource & {
  /** 元の絵の大きさ */
  picture: { width: number; height: number };
};

/** 余った長さのうち、どこまでずらすか。余りがなければずらさない */
const shift = (at: number, spare: number) =>
  `${spare === 0 ? 0 : (at / spare) * 100}%`;

/** 1件を表す正方形のアイコン。絵を切り取らず、枠の後ろでずらして見せる。題がすぐ隣にあるので、読み上げには出さない */
export function EntryIcon({ src, x, y, size, picture }: Props) {
  const { width, height } = picture;
  const style: CSSProperties = {
    backgroundImage: `url("${src}")`,
    backgroundSize: `${(width / size) * 100}% ${(height / size) * 100}%`,
    backgroundPosition: `${shift(x, width - size)} ${shift(y, height - size)}`,
  };
  return <span aria-hidden="true" className="entry-icon" style={style} />;
}
