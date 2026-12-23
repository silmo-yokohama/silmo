// 仕様: SCR-works, SCR-readme
import { Chips } from "@/components/ui/Chips";
import { EntryList } from "@/components/ui/entry/EntryList";
import { toPath, workFile } from "@/domain/files";
import { listedStack, stackNames, type Work } from "@/domain/work";
import { formatPeriod } from "@/domain/year-month";

type Props = {
  works: readonly Work[];
  /** 使った技術も出すか */
  showStack?: boolean;
};

/** 業務経歴を並べたもの。一覧と自己紹介で使う */
export function WorkEntries({ works, showStack = false }: Props) {
  return (
    <EntryList
      entries={works.map((work, index) => ({
        href: toPath(workFile(work.id)),
        meta: formatPeriod(work.period),
        title: work.title,
        details: (
          <>
            <p className="entry-sub">{work.role}</p>
            {showStack && (
              <Chips names={listedStack(stackNames(work), index)} />
            )}
          </>
        ),
      }))}
    />
  );
}
