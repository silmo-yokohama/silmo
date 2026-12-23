"use client";
// 仕様: SCR-terminal
// 設計: ARC-layers
import { createContext, type ReactNode, useContext } from "react";

import type { OutputLine } from "@/domain/terminal/lines";

/** ターミナルに出せる行。`live` は、出したあとも自分で動く部品（押せるボタン、進み具合のバーなど） */
export type TerminalLine = OutputLine | { kind: "live"; node: ReactNode };

/** 外から足せる行。`command` は、今いるシェルで打ったように見せる行 */
export type PrintedLine = TerminalLine | { kind: "command"; text: string };

export type Print = (lines: readonly PrintedLine[]) => void;

/** ターミナルに行を足す口。枠が持ち、ページの部品はここから足す */
export const PrintContext = createContext<Print>(() => {});

/**
 * ターミナルに行を足す関数。描き直しても、同じものを返す。
 * ターミナルを隠していても足せる。起動演出の間に足した行は、演出のあとに出る
 */
export const usePrint = () => useContext(PrintContext);
