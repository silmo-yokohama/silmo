// 仕様: SCR-projects
import { Chips } from "@/components/ui/Chips";
import { EntryCards } from "@/components/ui/entry/EntryCards";
import { EMPTY_NOTE, PROJECTS_INTRO } from "@/domain/documents";
import { projectEyecatch } from "@/domain/eyecatch";
import { projectFile, toPath } from "@/domain/files";
import type { Project } from "@/domain/project";
import { listedStack } from "@/domain/work";

import { STATUS_LABELS } from "./status-labels";

/** 個人開発の一覧のプレビュー */
export function ProjectList({ projects }: { projects: readonly Project[] }) {
  return (
    <>
      <h1>projects</h1>
      <p>{projects.length > 0 ? PROJECTS_INTRO : EMPTY_NOTE}</p>
      {projects.length > 0 && (
        <EntryCards
          entries={projects.map(({ id, name, status, stack }, index) => ({
            href: toPath(projectFile(id)),
            image: projectEyecatch(id),
            meta: STATUS_LABELS[status],
            title: name,
            details: <Chips names={listedStack(stack, index)} />,
          }))}
        />
      )}
    </>
  );
}
