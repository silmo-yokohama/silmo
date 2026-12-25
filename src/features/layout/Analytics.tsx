"use client";
// 仕様: SCR-legal
// 設計: ARC-guards
import Clarity from "@microsoft/clarity";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { useEffect } from "react";

type Props = {
  /** Microsoft Clarity のプロジェクトの ID。なければ、Clarity だけを動かさない */
  clarityId: string | undefined;
};

/** 見られたページ（Vercel）と、画面の使われ方（Clarity）を記録する。置くのは本番だけ */
export function Analytics({ clarityId }: Props) {
  useEffect(() => {
    if (clarityId) Clarity.init(clarityId);
  }, [clarityId]);
  return <VercelAnalytics />;
}
