// 仕様: SCR-common
import Link from "next/link";
import type { ReactNode } from "react";

type Props = { href: string; className?: string; children: ReactNode };

/** 本文の中のリンク。サイトの中は枠がタブで開き、外のサイトは新しいタブで開く */
export function TextLink({ href, className, children }: Props) {
  return href.startsWith("/") ? (
    // 表示の位置は枠が戻すので、Next.js には動かさせない
    <Link href={href} scroll={false} className={className}>
      {children}
    </Link>
  ) : (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}
