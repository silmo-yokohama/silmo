// 仕様: SCR-works
import { EMPTY_NOTE, WORKS_INTRO } from "@/domain/documents";
import type { Work } from "@/domain/work";

import { WorkEntries } from "./WorkEntries";

/** 業務経歴の一覧のプレビュー */
export function WorkList({ works }: { works: readonly Work[] }) {
  return (
    <>
      <h1>works</h1>
      <p>{works.length > 0 ? WORKS_INTRO : EMPTY_NOTE}</p>
      {works.length > 0 && <WorkEntries works={works} showStack />}
    </>
  );
}
