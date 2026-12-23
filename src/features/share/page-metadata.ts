// 仕様: SCR-common, OVW-quality
import type { Metadata } from 'next';

import { SITE, SOCIAL } from '@/domain/site';

import { SHARE_SIZE } from './ShareImage';

type PageInfo = {
  title: string;
  /** 公開したあとの住所 */
  path: string;
  /** 検索の結果と、共有したときのカードに出る説明 */
  description: string;
  /** 検索に載せないか。架空の見本のページで使う */
  hidden?: boolean;
  /** 共有したときの画像。なければ README のもの */
  image?: { path: string; alt: string };
};

const README_IMAGE = {
  path: '/share.png',
  alt: 'コードエディタ風の画面に、SilMoのロゴと名前、肩書きが出ている',
};

/** ページごとの題、説明、正しい住所と、共有したときのカード */
export function pageMetadata({
  title,
  path,
  description,
  hidden = false,
  image = README_IMAGE,
}: PageInfo): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE.name,
      locale: SITE.locale,
      type: 'website',
      images: [{ url: image.path, alt: image.alt, type: 'image/png', ...SHARE_SIZE }],
    },
    twitter: { card: 'summary_large_image', creator: SOCIAL.x.handle },
    ...(hidden && { robots: { index: false } }),
  };
}
