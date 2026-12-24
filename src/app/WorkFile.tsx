// 仕様: SCR-work, SCR-works
// 設計: ARC-layers
import { languageOf, workFile } from "@/domain/files";
import type { Work } from "@/domain/work";
import { toYearMonth } from "@/domain/year-month";
import { ExtensionView } from "@/features/layout/extensions/ExtensionView";
import { WorkBody, WorkHead, WorkSide } from "@/features/works/WorkDetail";

import { requireSource } from "./sources";

type Props = {
  work: Work;
  /** いつも見えるページか。スマホでは隠すページなら、絵を先に読まない */
  eager: boolean;
};

/** 業務経歴1件の詳細。1件のページと、PC の一覧のページに出す */
export async function WorkFile({ work, eager }: Props) {
  const file = workFile(work.id);
  return (
    <ExtensionView
      head={<WorkHead work={work} now={toYearMonth(new Date())} />}
      side={<WorkSide work={work} />}
      source={await requireSource(file)}
      language={languageOf(file)}
    >
      <WorkBody work={work} eager={eager} />
    </ExtensionView>
  );
}
