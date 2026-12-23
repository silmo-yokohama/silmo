// 仕様: SCR-common, SCR-readme, SCR-notfound
import type { Metadata } from "next";

import { listFiles } from "@/domain/files";
import type { Profile } from "@/domain/profile";

/** 公開する住所。canonical を作るときの頭にする */
const SITE_URL = "https://silmo.jp";
const SITE_NAME = "SilMo";

/** 全部のページに共通のもの */
export const SITE_METADATA: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  icons: { apple: "/images/apple-touch-icon.png" },
};

type Page = {
  title: string;
  /** そのページの、ただ1つの正しい住所 */
  path: string;
  /** 検索の結果に出る、短い説明 */
  description: string;
};

/** ページごとの題、説明、canonical */
export const pageMetadata = ({ title, path, description }: Page) => ({
  title,
  description,
  alternates: { canonical: path },
});

/** 業務経歴と個人開発のほかの、いつもあるファイル */
const FIXED_FILES = listFiles([], []);

/** いつもあるファイルのページ。題と住所は、ファイルの一覧から取る */
export function fileMetadata(file: string, description: string): Metadata {
  const page = FIXED_FILES.find((item) => item.file === file);
  if (!page) throw new Error(`${file} がファイルの一覧にありません`);
  return pageMetadata({ title: page.label, path: page.path, description });
}

/** 自己紹介だけは、サイトの題にする */
export function readmeMetadata({
  handle,
  fullName,
  title,
}: Pick<Profile, "handle" | "fullName" | "title">): Metadata {
  return {
    ...fileMetadata(
      "README.md",
      `${title}、${handle}（${fullName}）のサイトです。業務経歴、個人開発、スキルを、コードエディタ風の画面とターミナルで見られます。`,
    ),
    title: { absolute: `${handle} - ${title}` },
  };
}

/** ない住所。検索に出さない印は、404 を返すと Next.js が付ける */
export const MISSING_METADATA: Metadata = { title: "ファイルが見つかりません" };
