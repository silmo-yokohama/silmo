// 仕様: SCR-common, SCR-readme, SCR-notfound
import type { Metadata } from "next";

import { NOT_FOUND } from "@/domain/failure";
import { FILES, listPages } from "@/domain/files";
import type { Profile } from "@/domain/profile";
import { SHARE_SIZE } from "@/domain/share";
import { pageTitle, SITE_NAME, SITE_URL } from "@/domain/site";

/** 全部のページに共通のもの */
export const SITE_METADATA: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: pageTitle("%s") },
  icons: { apple: "/images/apple-touch-icon.png" },
};

type Page = {
  title: string;
  /** そのページの、ただ1つの正しい住所 */
  path: string;
  /** 検索の結果と、共有したときのカードに出る、短い説明 */
  description: string;
  /** 共有したときの画像。専用のものがなければ、ロゴと氏名のもの */
  image?: { url: string; alt: string };
};

const PROFILE_IMAGE = {
  url: "/share.png",
  alt: "コードエディタ風の画面に、SilMoのロゴと氏名、肩書きが出ている",
};

/** ページごとの題、説明、canonical と、共有したときのカード。カードの題と説明は、書かなければページと同じものになる */
export const pageMetadata = ({
  title,
  path,
  description,
  image = PROFILE_IMAGE,
}: Page): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "ja_JP",
    url: path,
    images: [{ ...image, ...SHARE_SIZE, type: "image/png" }],
  },
  twitter: { card: "summary_large_image" },
});

/** 業務経歴と個人開発のほかの、名前の決まっているファイル。学習の記録も、出すときのために入れる */
const FIXED_FILES = listPages([], [], true);

/** 名前の決まっているファイルのページ。題と住所は、ファイルの一覧から取る */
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
      FILES.readme,
      `${title}、${handle}（${fullName}）のサイトです。業務経歴、個人開発、スキルを、コードエディタ風の画面とターミナルで見られます。`,
    ),
    title: { absolute: `${handle} - ${title}` },
  };
}

/** ない住所。検索に出さない印は、404 を返すと Next.js が付ける */
export const MISSING_METADATA: Metadata = { title: NOT_FOUND };
