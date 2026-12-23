"use client";
// 仕様: SCR-common
import { useEffect, useRef, useState } from "react";

import { WIDE_SCREEN } from "@/components/ui/wide-screen";

/** スマホのメニューの開け閉め。開いたら中の × へ、閉じたら開いたボタンへ、フォーカスを移す */
export function useMenu() {
  const [menuOpen, setMenuOpen] = useState(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const opener = openButton.current;
    closeButton.current?.focus();
    const close = () => setMenuOpen(false);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    // 開いたまま PC の幅に広げたら閉じる。メニューの後ろは触れなくしてあり、そのままだと何も押せないため
    const wide = window.matchMedia(`(width >= ${WIDE_SCREEN})`);
    window.addEventListener("keydown", closeOnEscape);
    wide.addEventListener("change", close);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      wide.removeEventListener("change", close);
      opener?.focus();
    };
  }, [menuOpen]);

  return { menuOpen, setMenuOpen, openButton, closeButton };
}
