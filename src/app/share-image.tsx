// 仕様: SCR-common
// 設計: ARC-pages
import { ImageResponse } from "next/og";

import { loadGoogleFont } from "@/data/google-fonts";
import {
  cardText,
  SHARE_FONTS,
  SHARE_SIZE,
  type ShareCard,
} from "@/domain/share";
import { ShareImage } from "@/features/share/ShareImage";

/** 共有したときの画像を描く */
export async function shareImage(card: ShareCard): Promise<ImageResponse> {
  const text = cardText(card);
  const [code, japanese] = await Promise.all([
    loadGoogleFont("JetBrains Mono", 500, text),
    loadGoogleFont("Noto Sans JP", 700, text),
  ]);
  return new ImageResponse(<ShareImage card={card} />, {
    ...SHARE_SIZE,
    fonts: [
      { name: SHARE_FONTS.code, data: code, weight: 500 },
      { name: SHARE_FONTS.text, data: japanese, weight: 700 },
    ],
  });
}
