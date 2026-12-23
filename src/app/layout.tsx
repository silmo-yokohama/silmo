// 仕様: SCR-common, SCR-terminal, SCR-settings
// 設計: ARC-pages
import { JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";

import { getProfile } from "@/data/profile";
import { getProjects } from "@/data/projects";
import { getWorks } from "@/data/works";
import { listFiles } from "@/domain/files";
import { REPOSITORY_URL } from "@/domain/site";
import { toTerminalData } from "@/domain/terminal/data";
import { toYearMonth } from "@/domain/year-month";
import { EditorFrame } from "@/features/layout/EditorFrame";
import { APPEARANCE_SCRIPT } from "@/features/layout/settings/appearance-script";

import { version } from "../../package.json";
import "./globals.css";
import { SITE_METADATA } from "./page-metadata";

export const metadata = SITE_METADATA;

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

/** アイコン列から開く、外のサイト */
const LINKS = {
  repository: REPOSITORY_URL,
  social: "https://x.com/silmo_yokohama",
};

/** 組み立てたときの実際の値。Vercel の外では、ブランチとコミットの代わりに local と出す */
const BUILD = {
  version,
  branch: process.env["VERCEL_GIT_COMMIT_REF"] ?? "local",
  commit: process.env["VERCEL_GIT_COMMIT_SHA"]?.slice(0, 7) ?? "local",
  // next.config.ts が、組み立てのたびに入れる
  deployedAt: process.env["BUILD_TIME"]!,
};

/** 全部のページの一番外側。エディタの枠を、ページを移っても残る所に置く */
export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [works, projects, profile] = await Promise.all([
    getWorks(),
    getProjects(),
    getProfile(),
  ]);
  const data = toTerminalData(
    {
      files: listFiles(works, projects),
      works,
      projects,
      profile,
      build: BUILD,
    },
    toYearMonth(new Date()),
  );
  return (
    // 下のスクリプトが React より先に html の属性を足すので、その食い違いだけは知らせない
    <html lang="ja" className={jetbrainsMono.variable} suppressHydrationWarning>
      <head>
        {/* viewport に書くと、ページを移るたびに最初の色へ戻る（ARC-pages） */}
        <meta name="theme-color" content="#181818" />
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_SCRIPT }} />
      </head>
      <body>
        <EditorFrame data={data} links={LINKS}>
          {children}
        </EditorFrame>
      </body>
    </html>
  );
}
