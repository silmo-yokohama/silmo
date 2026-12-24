"use client";
// 仕様: SCR-terminal
import { useCallback, useEffect, useRef } from "react";

/** 一番下からこのくらいのずれなら、下にいるとみなす（px） */
const FOLLOW_MARGIN = 16;

type Box = { scrollTop: number; clientHeight: number; scrollHeight: number };

/**
 * 出力がスクロールしたあとも、一番下に付いていくか。
 * 上へ動いたときだけやめる。パネルを続けて縮めると、合わせ直す前に下とのずれが開くので、ずれだけでは決めない。
 * 文字を小さくして中身が縮んだときも、箱の高さが変わったときも、ブラウザが位置を上へ直す。人が遡ったのではないので、やめない
 * @param previous 前に見たときの箱
 */
export function keepsFollowing(
  following: boolean,
  previous: Box,
  box: Box,
): boolean {
  const { scrollTop, clientHeight, scrollHeight } = box;
  const atBottom = scrollTop + clientHeight >= scrollHeight - FOLLOW_MARGIN;
  const resized =
    scrollHeight < previous.scrollHeight ||
    clientHeight !== previous.clientHeight;
  return (
    atBottom || (following && (resized || scrollTop >= previous.scrollTop))
  );
}

const measure = ({ scrollTop, clientHeight, scrollHeight }: Box): Box => ({
  scrollTop,
  clientHeight,
  scrollHeight,
});

/** 行が増えたら一番下に付いていく箱。上に遡っている間は、付いていかない */
export function useFollowBottom() {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const seen = useRef<Box>({ scrollTop: 0, clientHeight: 0, scrollHeight: 0 });

  const settle = useCallback(() => {
    if (!box.current) return;
    // 隠した箱は、出し直すと一番上に戻る。遡っていたときは、見ていた所に戻す
    box.current.scrollTop = following.current
      ? box.current.scrollHeight
      : seen.current.scrollTop;
  }, []);

  /** 付いていっている間だけ、すぐに一番下へ合わせ直す。行が流れるたびに呼ぶと、遡り始めた人を引き戻す */
  const settleNow = useCallback(() => {
    if (following.current) settle();
  }, [settle]);

  /** 遡っていても、一番下へ戻って付いていく */
  const follow = useCallback(() => {
    following.current = true;
    settle();
  }, [settle]);

  /** 中の部品が見えていれば、一番下に付いていく。見えない所まで遡っていたら、読んでいる所を動かさない */
  const followIfSeen = (part: Element) => {
    if (!box.current) return;
    const { bottom } = box.current.getBoundingClientRect();
    if (part.getBoundingClientRect().top < bottom) follow();
  };

  const onScroll = () => {
    if (!box.current) return;
    following.current = keepsFollowing(
      following.current,
      seen.current,
      box.current,
    );
    seen.current = measure(box.current);
  };

  // 行、スピナー、パネルの高さの、どれが変わっても合わせ直す
  useEffect(() => {
    if (!box.current || !content.current) return;
    const { current: scroller } = box;
    const observer = new ResizeObserver(() => {
      // 候補の一覧を、打つ行が隠れない高さで止めるのに使う（terminal.css）
      const prompt = scroller.querySelector<HTMLElement>(".terminal-prompt");
      scroller.style.setProperty("--box-height", `${scroller.clientHeight}px`);
      scroller.style.setProperty(
        "--prompt-height",
        `${prompt?.offsetHeight ?? 0}px`,
      );
      settle();
    });
    observer.observe(scroller);
    observer.observe(content.current);
    return () => observer.disconnect();
  }, [settle]);

  return { box, content, follow, followIfSeen, settleNow, onScroll };
}
