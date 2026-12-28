// 設計: DAT-eyecatch, DAT-screens, DAT-diagram
// テストだけで使う。`public/` に置いた画像を読む
import { readdirSync, readFileSync, statSync } from "node:fs";
import { expect } from "vitest";

const PUBLIC = new URL("../../public/", import.meta.url);

/** `public/images/` の中のフォルダに置いてある PNG の、拡張子を除いた名前 */
export const pngNamesIn = (folder: string) =>
  readdirSync(new URL(`images/${folder}/`, PUBLIC)).map((file) =>
    file.replace(/\.png$/, ""),
  );

/** ファイルの重さ（バイト） */
export const bytesOf = (src: string) =>
  statSync(new URL(`.${src}`, PUBLIC)).size;

/** PNG の頭に書いてある大きさ */
export function pngSizeOf(src: string) {
  const png = readFileSync(new URL(`.${src}`, PUBLIC));
  expect(png.subarray(1, 4).toString("latin1"), src).toBe("PNG");
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}
