// 仕様: SCR-readme
import { TextLink } from "@/components/ui/TextLink";
import { toPath, workFile } from "@/domain/files";
import type { Work } from "@/domain/work";
import { formatPeriod } from "@/domain/year-month";

/** 自己紹介に出す、最近の業務経歴。1件のどこを押しても開く */
export function RecentWorks({ works }: { works: readonly Work[] }) {
  return (
    <ul className="recent-works">
      {works.map(({ id, period, title, role }) => (
        <li key={id}>
          <p className="entry-meta">{formatPeriod(period)}</p>
          <div>
            <TextLink href={toPath(workFile(id))} className="entry-link">
              {title}
            </TextLink>
            <p className="entry-sub">{role}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
