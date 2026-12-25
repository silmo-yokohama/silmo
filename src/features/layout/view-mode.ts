"use client";
// 仕様: SCR-common
import { createContext, useContext } from "react";

import type { ViewMode } from "@/domain/files";

/** 表示の切り替え。枠が持ち、開いているファイルが読む。ほかのファイルを開いても続くように、枠に置く */
export const ViewModeContext = createContext<ViewMode>("preview");
export const useViewMode = () => useContext(ViewModeContext);

/** 本文の中のタブから、表示を切り替える */
export const SetViewModeContext = createContext<(mode: ViewMode) => void>(
  () => {},
);
export const useSetViewMode = () => useContext(SetViewModeContext);
