// 仕様: SCR-legal

/** 中の文字を伏せて、Microsoft Clarity に記録させる印。打った文字が入力欄の外に出る所に付ける */
export const CLARITY_MASK = { 'data-clarity-mask': 'true' } as const;

/**
 * 見る人が文字を打つ欄に付ける印。Clarity は入力欄の中をいつも伏せるが、
 * そのままだと、打った文字から計算した短い値と、おおよその長さは送る。属性の値に secret があると、どちらも送らない
 */
export const CLARITY_SECRET = { 'data-private': 'secret' } as const;
