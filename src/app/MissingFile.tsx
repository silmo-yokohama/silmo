// 仕様: SCR-notfound
// 設計: ARC-pages
import { notFound } from "next/navigation";
import { Suspense } from "react";

import NotFound from "./not-found";

/** 404 を返させるだけの部品 */
function Status404(): never {
  notFound();
}

/**
 * ない住所のページ。`notFound()` をページから直接呼ぶと、返る HTML の本文が空になり、JavaScript がないと読めない。
 * Suspense の中で呼ぶと、404 のまま、代わりの中身が HTML に入る。先に作っておくページ（`generateStaticParams` のあるものと、住所の決まっているもの）でだけ効く
 */
export function MissingFile() {
  return (
    <Suspense fallback={<NotFound />}>
      <Status404 />
    </Suspense>
  );
}
