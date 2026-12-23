// 仕様: SCR-common, SCR-settings
import { FILES, type ViewMode } from "./files";

/** 選んだ表示。設定だけは別に覚える。ソースで読んでいる人にも選ぶ欄を見せ、ほかのファイルに戻ったらソースのままにするため */
export type ViewModes = { files: ViewMode; settings: ViewMode };

export const INITIAL_VIEW_MODES: ViewModes = {
  files: "preview",
  settings: "preview",
};

const keyOf = (file: string): keyof ViewModes =>
  file === FILES.settings ? "settings" : "files";

/** そのファイルを、どちらの表示で見せるか */
export const viewModeOf = (modes: ViewModes, file: string): ViewMode =>
  modes[keyOf(file)];

/** そのファイルを見ているときに、表示を選んだ */
export const changeViewMode = (
  modes: ViewModes,
  file: string,
  mode: ViewMode,
): ViewModes => ({ ...modes, [keyOf(file)]: mode });
