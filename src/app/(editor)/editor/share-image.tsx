// 仕様: OVW-quality
import { ImageResponse } from 'next/og';

import type { ShareCard } from '@/domain/share';
import { SHARE_SIZE, ShareImage } from '@/features/share/ShareImage';
import { SITE } from '@/lib/constants';

/** 記号と、画像の枠に出る文字。カードの中身の文字は、描くときに足す */
const FRAME_TEXT = 'silmo.jp › main MD README works projects :…→0123456789';

/**
 * Google Fonts から、使う文字だけに絞ったフォントを取る。日本語のフォントは丸ごとだと数MBになるため。
 * 取るのはサーバーで、画像を作るときだけ。見る人のブラウザからは取りに行かない
 */
async function loadFont(family: string, weight: number, text: string): Promise<ArrayBuffer> {
  const query = new URLSearchParams({ family: `${family}:wght@${weight}`, text });
  const css = await fetch(`https://fonts.googleapis.com/css2?${query}`, { cache: 'force-cache' });
  const url = /src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('truetype'\)/.exec(
    await css.text(),
  )?.[1];
  if (!url) throw new Error(`共有用の画像のフォントを取れません: ${family} (${css.status})`);
  const font = await fetch(url, { cache: 'force-cache' });
  if (!font.ok) throw new Error(`共有用の画像のフォントを取れません: ${family} (${font.status})`);
  return font.arrayBuffer();
}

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
