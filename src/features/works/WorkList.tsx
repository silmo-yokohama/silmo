// 仕様: SCR-works
import { Chips } from "@/components/ui/Chips";
import { EntryCards } from "@/components/ui/entry/EntryCards";
import { EMPTY_NOTE, WORKS_INTRO } from "@/domain/documents";
import { workEyecatch } from "@/domain/eyecatch";
import { toPath, workFile } from "@/domain/files";
import { listedStack, stackNames, type Work } from "@/domain/work";
import { formatPeriod } from "@/domain/year-month";

/** 業務経歴の一覧のプレビュー */
export function WorkList({ works }: { works: readonly Work[] }) {
  return (
    <>
      <h1>works</h1>
      <p>{works.length > 0 ? WORKS_INTRO : EMPTY_NOTE}</p>
      {works.length > 0 && (
        <EntryCards
          entries={works.map((work, index) => ({
            href: toPath(workFile(work.id)),
            image: workEyecatch(work.id),
            meta: formatPeriod(work.period),
            title: work.title,
            details: (
              <>
                <p className="entry-sub">{work.role}</p>
                <Chips names={listedStack(stackNames(work), index)} />
              </>
            ),
          }))}
        />
      )}
    </>
  );
}
