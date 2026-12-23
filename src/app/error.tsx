"use client";
// 仕様: SCR-common
// 設計: ARC-pages
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useContext, useEffect, useEffectEvent } from "react";

import { LOAD_FAILURE, RETRY } from "@/domain/failure";
import { text } from "@/domain/terminal/lines";
import { ReloadContext } from "@/features/layout/reload";
import { usePrint } from "@/features/layout/terminal/usePrint";

type Props = { error: unknown; reset: () => void };

/** 今出ている失敗の画面の住所と、その読み直し。ターミナルに残った前のボタンを押しても、今の画面に効かせる */
let shown: { path: string; reload: () => void } | undefined;

/**
 * 本文とターミナルの「もう一度試す」。リンクにすると、押したことが枠を通る。
 * ほかのファイルへ移ったあとなら、枠がこの住所を開き直す。移っている途中なら、枠が移るのをやめる
 */
function RetryLink({ path }: { path: string }) {
  return (
    <Link
      href={path}
      scroll={false}
      prefetch={false}
      className="chip-button my-1"
      onClick={({ currentTarget }) => {
        if (shown?.path !== path) return;
        // 読めると本文のボタンは消えるので、本文の箱へフォーカスを移しておく
        currentTarget.closest<HTMLElement>("[role=region]")?.focus();
        shown.reload();
      }}
    >
      {RETRY}
    </Link>
  );
}

/** ページの中身を読めなかったとき。枠は残るので、ツリーからほかのファイルも開ける */
export default function ErrorPage({ error, reset }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const print = usePrint();
  const startReload = useContext(ReloadContext);
  useEffect(() => {
    // Next.js の retry は枠まで読み直すので、読み終わるまでほかのファイルへ移れない。同じ住所を開き直すと、ページだけを読む
    const reload = () =>
      startReload(() => {
        // 戻る・進むの途中なら、住所がもう離れている。戻り先を履歴から消さないように足す
        const here = window.location.pathname === pathname;
        router[here ? "replace" : "push"](pathname, { scroll: false });
        reset();
      });
    shown = { path: pathname, reload };
    return () => {
      shown = undefined;
    };
  }, [startReload, router, pathname, reset]);

  const report = useEffectEvent(() =>
    print([
      text("Error: ファイルを読み込めませんでした", "error"),
      {
        kind: "live",
        node: <RetryLink path={pathname} />,
      },
    ]),
  );
  // 失敗1回につき、1度だけ伝える
  useEffect(() => report(), [error]);

  return (
    <article className="preview">
      <h1>{LOAD_FAILURE.title}</h1>
      <p>{LOAD_FAILURE.reason}</p>
      <RetryLink path={pathname} />
    </article>
  );
}
