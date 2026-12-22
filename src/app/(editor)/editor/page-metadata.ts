// 仕様: SCR-common
import type { Metadata } from 'next';

/** ページごとのタイトルと正しい住所。`path` は公開したあとの住所で書く */
export function pageMetadata(title: string, path: string, description?: string): Metadata {
  return { title, description, alternates: { canonical: path } };
}
