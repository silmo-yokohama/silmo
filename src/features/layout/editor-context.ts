'use client';
// 仕様: SCR-common
import { createContext, useContext } from 'react';

export type ViewMode = 'preview' | 'source';

/** 表示の切り替え。枠が持ち、開いているファイルが読む */
export const ViewModeContext = createContext<ViewMode>('preview');
export const useViewMode = () => useContext(ViewModeContext);

/** 開くのに失敗したことを、枠に伝える。枠はターミナルに「もう一度試す」を出す */
export const ReportFailureContext = createContext<(retry: () => void) => void>(() => {});
export const useReportFailure = () => useContext(ReportFailureContext);
