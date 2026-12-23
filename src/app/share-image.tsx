// 仕様: OVW-quality
import { ImageResponse } from 'next/og';

import { loadFont } from '@/data/share-font';
import type { ShareCard } from '@/domain/share';
import { SHARE_SIZE, ShareImage } from '@/features/share/ShareImage';
import { SITE } from '@/domain/site';

/** 記号と、画像の枠に出る文字。カードの中身の文字は、描くときに足す */
const FRAME_TEXT = 'silmo.jp › main MD README works projects :…→0123456789';

/** 同じ文字を2度頼まないように、使う文字だけにして並べる */
const uniqueText = (...texts: string[]) => [...new Set(texts.join(''))].sort().join('');

export async function shareImage(card: ShareCard): Promise<ImageResponse> {
  const { file, heading, art = '', facts } = card;
  const text = uniqueText(FRAME_TEXT, file, heading, art, ...facts.flat());
  const [code, japanese] = await Promise.all([
    loadFont('JetBrains Mono', 500, text),
    loadFont('Noto Sans JP', 700, text),
  ]);
  return new ImageResponse(<ShareImage card={card} site={new URL(SITE.url).host} />, {
    ...SHARE_SIZE,
    fonts: [
      { name: 'code', data: code, weight: 500 },
      { name: 'text', data: japanese, weight: 700 },
    ],
  });
}
