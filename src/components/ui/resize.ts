// 仕様: 全体

/** 大きさを変える境目の向き。`vertical` は左側の幅を、`horizontal` は下側の高さを変える */
export type Orientation = "vertical" | "horizontal";

/** 大きさを変える相手の、今の場所と大きさ（px） */
type Target = Pick<
  DOMRect,
  "left" | "right" | "top" | "bottom" | "width" | "height"
>;
type Point = { clientX: number; clientY: number };

/** 矢印キー1回で動かす幅（px）。文字1〜2個ぶんで、細かく合わせやすい */
const KEY_STEP = 16;

/** つまんだ所と、相手の端とのずれ（px）。つまんだときに、大きさが飛ばないようにする */
export const grabOffset = (
  orientation: Orientation,
  point: Point,
  target: Target,
): number =>
  orientation === "vertical"
    ? point.clientX - target.right
    : point.clientY - target.top;

/** 引いた先の大きさ（px） */
export const draggedSize = (
  orientation: Orientation,
  point: Point,
  offset: number,
  target: Target,
): number =>
  orientation === "vertical"
    ? point.clientX - offset - target.left
    : target.bottom - (point.clientY - offset);

/** 矢印キーを押した先の大きさ（px）。大きさを変えないキーなら `undefined` */
export function steppedSize(
  orientation: Orientation,
  key: string,
  target: Target,
): number | undefined {
  const [size, smaller, bigger] =
    orientation === "vertical"
      ? [target.width, "ArrowLeft", "ArrowRight"]
      : [target.height, "ArrowDown", "ArrowUp"];
  if (key === bigger) return size + KEY_STEP;
  if (key === smaller) return size - KEY_STEP;
  return undefined;
}
