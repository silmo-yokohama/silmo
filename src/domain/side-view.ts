// 仕様: SCR-common, SCR-play
import { entryFolderOf, FILES } from "./files";

/** 左の列に出せる画面。アイコン列にも、この順に並べる */
export const SIDE_VIEWS = ["explorer", "extensions", "branches"] as const;

export type SideView = (typeof SIDE_VIEWS)[number];

/**
 * ファイルが前に出たあとに、左の列に出す画面。ふだんは、そのファイルが並んでいる画面にする。
 * 設定はどこにも並ばないので、今の画面のままにする。ブランチの画面は、続けて選べるように出したままにする
 * @param view 今出している画面
 */
export function sideViewFor(file: string, view: SideView): SideView {
  if (file === FILES.settings || view === "branches") return view;
  return entryFolderOf(file) ? "extensions" : "explorer";
}
