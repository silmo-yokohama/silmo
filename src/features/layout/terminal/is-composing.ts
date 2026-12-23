// 仕様: SCR-terminal

/** 日本語の変換のためのキーか。Safari は確定の Enter を変換中と言わないので、番号でも見る */
export const isComposing = (event: KeyboardEvent) =>
  event.isComposing || event.keyCode === 229;
