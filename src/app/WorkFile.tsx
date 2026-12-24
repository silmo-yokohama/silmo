// 仕様: SCR-work, SCR-works
// 設計: ARC-layers
import { workFile } from "@/domain/files";
import type { Work } from "@/domain/work";
import { toYearMonth } from "@/domain/year-month";
import { WorkBody, WorkHead, WorkSide } from "@/features/works/WorkDetail";

import { ExtensionPage } from "./ExtensionPage";

type Props = {
  work: Work;
  /** いつも見えるページか。スマホでは隠すページなら、絵を先に読まない */
  eager: boolean;
};

/** 業務経歴1件の詳細。1件のページと、PC の一覧のページに出す */
export function WorkFile({ work, eager }: Props) {
  return (
    <ExtensionPage
      file={workFile(work.id)}
      head={<WorkHead work={work} now={toYearMonth(new Date())} />}
      side={<WorkSide work={work} />}
    >
      <WorkBody work={work} eager={eager} />
    </ExtensionPage>
  );
}
