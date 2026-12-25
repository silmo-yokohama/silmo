// 仕様: SCR-common, SCR-terminal

/** 文字だけの応答に付ける種類。文字コードも付けて、日本語が化けないようにする */
export const PLAIN_TEXT = {
  "Content-Type": "text/plain; charset=utf-8",
} as const;
