// 仕様: SCR-common
// 設計: ARC-pages
import { JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";

import { EditorFrame } from "@/features/layout/EditorFrame";

import "./globals.css";
import { FILES } from "./placeholder/files";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

/** アイコン列から開く、外のサイト */
const LINKS = {
  repository: "https://github.com/silmo-yokohama/silmo",
  social: "https://x.com/silmo_yokohama",
};

/** 組み立てたときの実際の値。Vercel の外では、コミットの代わりに local と出す */
const BUILD = {
  commit: process.env["VERCEL_GIT_COMMIT_SHA"]?.slice(0, 7) ?? "local",
  // next.config.ts が、組み立てのたびに入れる
  deployedAt: process.env["BUILD_TIME"]!,
};

/** 全部のページの一番外側。エディタの枠を、ページを移っても残る所に置く */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja" className={jetbrainsMono.variable}>
      <head>
        {/* viewport に書くと、ページを移るたびに最初の色へ戻る（ARC-pages） */}
        <meta name="theme-color" content="#181818" />
      </head>
      <body>
        <EditorFrame files={FILES} links={LINKS} build={BUILD}>
          {children}
        </EditorFrame>
      </body>
    </html>
  );
}
