// 仕様: SCR-settings
// 設計: ARC-pages
import { SETTING_ITEMS, SETTING_NAMES, textZoom } from "@/domain/settings";

/** ブラウザに残すときの名前 */
export const SETTINGS_KEY = "silmo:settings";
/** 文字の大きさの倍率を入れる、CSS の変数 */
export const TEXT_ZOOM = "--text-zoom";

const ZOOMS = Object.fromEntries(
  SETTING_ITEMS.flatMap(({ id, choices }) =>
    id === "fontSize"
      ? choices.map(({ value }) => [value, textZoom(value)])
      : [],
  ),
);

/**
 * 残してある配色と文字の大きさを、画面を描く前に効かせるスクリプト。React を待つと、ダークの色が一瞬見える。
 * 知らない配色は colors.css に当たらず、最初の色のまま。知らない大きさは入れない。このあと枠が読み直して整える
 */
export const APPEARANCE_SCRIPT = `try {
  const saved = JSON.parse(localStorage.getItem(${JSON.stringify(SETTINGS_KEY)}));
  const root = document.documentElement;
  root.dataset.theme = saved[${JSON.stringify(SETTING_NAMES.theme)}];
  const zoom = ${JSON.stringify(ZOOMS)}[saved[${JSON.stringify(SETTING_NAMES.fontSize)}]];
  if (zoom) root.style.setProperty("${TEXT_ZOOM}", zoom);
} catch {}`;
