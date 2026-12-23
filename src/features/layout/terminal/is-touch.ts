// 仕様: SCR-terminal

/** 主に指で使う端末か。打つ所を選ぶとキーボードがせり上がるので、勝手に選ばないように見分ける */
export const isTouch = () => window.matchMedia("(pointer: coarse)").matches;
