// 仕様: 全体

/** PC とスマホの境目。これより広ければ PC の形にする。CSS では Tailwind の md を使う */
export const WIDE_SCREEN = "48rem";

/** 今 PC の形かを、`matchMedia` で確かめるときの条件 */
export const WIDE_QUERY = `(width >= ${WIDE_SCREEN})`;
