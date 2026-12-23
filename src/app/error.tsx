"use client";
// 仕様: SCR-common
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent } from "react";

import { text } from "@/domain/terminal/lines";
import { usePrint } from "@/features/layout/terminal/usePrint";

type Props = { error: unknown; retry: () => void };

/** ページの中身を読めなかったとき。枠は残るので、ツリーからほかのファイルも開ける */
export default function ErrorPage({ error, retry }: Props) {
  const pathname = usePathname();
  const print = usePrint();
  const report = useEffectEvent(() =>
    print([
      text("Error: ファイルを読み込めませんでした", "error"),
      {
        kind: "live",
        // ほかのファイルへ移ったあとに押したら、枠がこの住所を開き直す。リンクにすると、どちらも同じ道を通る
        node: (
          <Link
            href={pathname}
            scroll={false}
            prefetch={false}
            className="chip-button my-1"
            onClick={() => {
              if (window.location.pathname === pathname) retry();
            }}
          >
            もう一度試す
          </Link>
        ),
      },
    ]),
  );
  // 失敗1回につき、1度だけ伝える
  useEffect(() => report(), [error]);

  return (
    <article className="preview">
      <h1>読み込めませんでした</h1>
      <p>通信か、データの置き場所で問題が起きています。</p>
      <button
        type="button"
        className="chip-button"
        onClick={({ currentTarget }) => {
          // 読めるとボタンが消えるので、本文の箱へフォーカスを移しておく
          currentTarget.closest<HTMLElement>("[role=region]")?.focus();
          retry();
        }}
      >
        もう一度試す
      </button>
    </article>
  );
}
