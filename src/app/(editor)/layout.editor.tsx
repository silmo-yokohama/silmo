// 仕様: SCR-common
import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';

import { ClarityInit } from '@/components/layout/clarity';
import { EDITOR_BASE } from '@/domain/files';
import { APPEARANCE_SCRIPT } from '@/domain/settings';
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
  title: { default: SITE.name, template: `%s | ${SITE.name}` },
  icons: { icon: '/favicon.ico', apple: '/images/apple-touch-icon.png' },
  // 仮の住所に置いている間は、検索に載せない
  robots: EDITOR_BASE ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  colorScheme: 'dark',
};

const production = process.env.VERCEL_ENV === 'production';
const clarityId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;

/** エディタの画面の一番外側。公開中のサイトとは、見た目も部品も混ぜない（Clarity の読み込みだけは同じものを使う） */
export default function EditorRootLayout({ children }: { children: ReactNode }) {
  return (
    // 下のスクリプトが React より先に html の属性を足すので、その食い違いだけは知らせない
    <html lang="ja" className={jetbrainsMono.variable} suppressHydrationWarning>
      <head>
        {/* viewport に書くと、ページを移るたびに最初の色へ戻る。枠に置いて、選んだ配色の色を残す */}
        <meta name="theme-color" content="#181818" suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_SCRIPT }} />
      </head>
      <body>
        {children}
        {/* 本番でだけ動かす。Vercel は Cookie を使わず、Clarity は使う */}
        {production && <Analytics />}
        {production && clarityId && <ClarityInit projectId={clarityId} />}
      </body>
    </html>
  );
}
