"use client";
// 仕様: SCR-common
import { createContext, useContext } from "react";

import type { ViewMode } from "@/domain/files";

/** 表示の切り替え。枠が持ち、開いているファイルが読む。ほかのファイルを開いても続くように、枠に置く */
export const ViewModeContext = createContext<ViewMode>("preview");
export const useViewMode = () => useContext(ViewModeContext);
