// 仕様: SCR-settings
// 設計: ARC-pages

/** 送った位置を、文字の大きさが1倍のときの位置にする。大きさを変えても、同じ所に戻せるように、こちらで覚える */
export const toSavedPosition = (top: number, zoom: number) => top / zoom;

/** 覚えた位置を、今の倍率での位置に戻す。初めて出すものは、一番上から始める */
export const fromSavedPosition = (saved: number | undefined, zoom: number) =>
  (saved ?? 0) * zoom;
