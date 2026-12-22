// 仕様: 全体
import RootLayout, { metadata as siteMetadata } from './(current)/layout';
import NotFound from './(current)/not-found';

export const metadata = siteMetadata;

/**
 * どのページにも当たらない住所で出す、公開中のサイトの「見つからない」。
 * 一番外側の枠が、公開中のサイトとエディタの画面の2つある間だけ要る（どちらの枠で出すかを Next.js が選べないため）
 */
export default function GlobalNotFound() {
  return (
    <RootLayout>
      <NotFound />
    </RootLayout>
  );
}
