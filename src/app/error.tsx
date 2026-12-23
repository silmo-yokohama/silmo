"use client";
// 仕様: SCR-common
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useContext, useEffect, useEffectEvent } from "react";

import { text } from "@/domain/terminal/lines";
import { ReloadContext } from "@/features/layout/reload";
import { usePrint } from "@/features/layout/terminal/usePrint";

type Props = { error: unknown; reset: () => void };

/** 今出ている失敗の画面を読み直す。ターミナルに残った前のボタンを押しても、今の画面に効かせる */
let reloadShown: (() => void) | undefined;

/** ページの中身を読めなかったとき。枠は残るので、ツリーからほかのファイルも開ける */
export default function ErrorPage({ error, reset }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const print = usePrint();
  const startReload = useContext(ReloadContext);
  useEffect(() => {
    // Next.js の retry は枠まで読み直すので、読み終わるまでほかのファイルへ移れない。同じ住所を開き直すと、ページだけを読む
    reloadShown = () =>
      startReload(() => {
        router.replace(pathname, { scroll: false });
        reset();
      });
    return () => {
      reloadShown = undefined;
    };
  }, [startReload, router, pathname, reset]);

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
              if (window.location.pathname === pathname) reloadShown?.();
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
          reloadShown?.();
        }}
      >
        もう一度試す
      </button>
    </article>
  );
}
