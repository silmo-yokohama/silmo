// 仕様: SCR-common
import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';

import { SETTINGS_KEY } from '@/domain/settings';
import { SITE } from '@/lib/constants';

import './editor.css';

// 英数字だけを読み込む。日本語は端末のフォントで出し、速さの目標（OVW-quality）を守る
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'silmo', template: '%s | silmo' },
  icons: { icon: '/favicon.ico', apple: '/images/apple-touch-icon.png' },
  // 仮の住所に置いている間は、検索に載せない
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#181818',
  colorScheme: 'dark',
};

/**
 * 残してある配色と文字の大きさを、画面を描く前に効かせる。あとから変えると、暗い色が一瞬見える。
 * 知らない値が入っていても、CSS に当たらないだけなので確かめない。このあと枠が読み直して整える
 */
const APPEARANCE_SCRIPT = `try {
  const saved = JSON.parse(localStorage.getItem(${JSON.stringify(SETTINGS_KEY)}));
  const root = document.documentElement;
  root.dataset.theme = saved['appearance.theme'];
  root.style.setProperty('--font-size', saved['appearance.fontSize']);
} catch {}`;

/** エディタの画面の一番外側。公開中のサイトとは、見た目も部品も混ぜない */
export default function EditorRootLayout({ children }: { children: ReactNode }) {
  return (
    // 下のスクリプトが React より先に html の属性を足すので、その食い違いだけは知らせない
    <html lang="ja" className={jetbrainsMono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
