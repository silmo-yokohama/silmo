// 仕様: SCR-common
import type { ReactNode } from "react";

/** 全部のページの一番外側 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
