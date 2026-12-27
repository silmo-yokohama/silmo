// 仕様: SCR-common, SCR-extensions, SCR-learning, SCR-terminal, SCR-settings
// 設計: ARC-pages, ARC-guards
import { JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";

import { SITE_VERSION } from "@/data/changelog";
import { getProfile } from "@/data/profile";
import { getProjects } from "@/data/projects";
import { getWorks } from "@/data/works";
import { CONSOLE_SCRIPT, HTML_COMMENT } from "@/domain/about-files";
import { listFiles } from "@/domain/files";
import { hasLearning } from "@/domain/profile";
import { isProduction, REPOSITORY_URL } from "@/domain/site";
import { toTerminalData } from "@/domain/terminal/data";
import { toYearMonth } from "@/domain/year-month";
import { Analytics } from "@/features/layout/Analytics";
import { EditorFrame } from "@/features/layout/EditorFrame";
import { APPEARANCE_SCRIPT } from "@/features/layout/settings/appearance-script";

import { getExtensions } from "./extensions";
import "./globals.css";
import { SITE_METADATA } from "./page-metadata";

export const metadata = SITE_METADATA;

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

/** アイコン列とブランチの画面から開く、外のサイト */
const LINKS = {
  repository: REPOSITORY_URL,
  social: "https://x.com/silmo_yokohama",
};

/** 組み立てたときの実際の値。Vercel の外では、ブランチとコミットの代わりに local と出す */
const BUILD = {
  version: SITE_VERSION,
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
  const [works, projects, profile, extensions] = await Promise.all([
    getWorks(),
    getProjects(),
    getProfile(),
    getExtensions(),
  ]);
  const data = toTerminalData(
    {
      files: listFiles(works, projects, hasLearning(profile)),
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
        {/* React はコメントを HTML に出せないので、画面に出ない template の中に入れる */}
        <template dangerouslySetInnerHTML={{ __html: HTML_COMMENT }} />
        {/* viewport に書くと、ページを移るたびに最初の色へ戻る（ARC-pages） */}
        <meta name="theme-color" content="#181818" />
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: CONSOLE_SCRIPT }} />
      </head>
      <body>
        <EditorFrame data={data} links={LINKS} extensions={extensions}>
          {children}
        </EditorFrame>
        {isProduction(process.env["VERCEL_ENV"]) && (
          <Analytics
            clarityId={process.env["NEXT_PUBLIC_CLARITY_PROJECT_ID"]}
          />
        )}
      </body>
    </html>
  );
}
