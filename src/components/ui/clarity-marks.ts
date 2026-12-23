// 仕様: SCR-legal
// 設計: ARC-guards

/**
 * 中の文字を伏せて、Microsoft Clarity に記録させる印。文字の数だけは送られる。
 * 打った文字が入力欄の外に出る所を、まとめて囲む一番外の箱に付ける（ARC-guards）。
 * 最初に描くときから、いつも付けておく。Clarity は、あとから付いた印を見ない
 */
export const CLARITY_MASK = { "data-clarity-mask": "true" } as const;

/**
 * 見る人が文字を打つ欄に付ける印。Clarity は入力欄の中をいつも伏せるが、
 * そのままだと、打った文字から計算した短い値も送る。属性の値に secret があると、その値を送らない
 */
export const CLARITY_SECRET = { "data-private": "secret" } as const;
