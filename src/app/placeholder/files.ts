// 仕様: SCR-common
import { listFiles } from "@/domain/files";

/** 架空の業務経歴と個人開発。本物のデータを読むようになったら（T5）、フォルダごと消す */
export const FILES = listFiles(
  [
    { id: "sample-shop", title: "見本の業務経歴1" },
    { id: "sample-tool", title: "見本の業務経歴2" },
  ],
  [
    { id: "sample-app", name: "見本の個人開発1" },
    { id: "sample-game", name: "見本の個人開発2" },
  ],
);
