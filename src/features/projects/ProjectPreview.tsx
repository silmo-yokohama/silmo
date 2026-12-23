// 仕様: SCR-project
import { Chips } from "@/components/ui/Chips";
import { EntryHead } from "@/components/ui/entry/EntryHead";
import { TextLink } from "@/components/ui/TextLink";
import { projectEyecatch } from "@/domain/eyecatch";
import { formatProjectPeriod, type Project } from "@/domain/project";

import { STATUS_LABELS } from "./status-labels";

/** 個人開発1件のプレビュー。中身のない項目は、見出しごと出さない */
export function ProjectPreview({ project }: { project: Project }) {
  const { purpose, name, status, summary, links, why, stack } = project;
  return (
    <>
      <EntryHead
        image={projectEyecatch(project.id)}
        meta={purpose}
        title={name}
      >
        <p className="entry-sub">
          {STATUS_LABELS[status]} / {formatProjectPeriod(project)}
        </p>
        <p>{summary}</p>
        {(links.site || links.repo) && (
          <p className="project-links">
            {links.site && (
              <TextLink href={links.site} className="project-site">
                サイト
              </TextLink>
            )}
            {links.repo && <TextLink href={links.repo}>リポジトリ</TextLink>}
          </p>
        )}
      </EntryHead>
      {why && (
        <>
          <h2>作ったわけ</h2>
          <p>{why}</p>
        </>
      )}
      <h2>使った技術</h2>
      <Chips names={stack} />
    </>
  );
}
