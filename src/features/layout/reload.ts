"use client";
// 仕様: SCR-common
import {
  createContext,
  startTransition,
  type TransitionStartFunction,
} from "react";

/** 読めなかったページを読み直す口。枠が持ち、読み終わるまでターミナルにスピナーを出す */
export const ReloadContext =
  createContext<TransitionStartFunction>(startTransition);
