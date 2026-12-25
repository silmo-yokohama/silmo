// 仕様: SCR-readme
// 設計: DAT-changelog
import type { Release } from "@/domain/changelog";

import changelog from "./changelog.json";

/** 更新履歴。新しい順に書いてある。JSON の中の言葉は型で絞れないので、形は changelog.test.ts で確かめる */
export const CHANGELOG = changelog as Release[];
