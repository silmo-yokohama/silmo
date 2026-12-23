// 仕様: SCR-projects
import { Chips } from "@/components/ui/Chips";
import { EntryList } from "@/components/ui/entry/EntryList";
import { EMPTY_NOTE, PROJECTS_INTRO } from "@/domain/documents";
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
        <EntryList
          entries={projects.map(({ id, name, status, stack }, index) => ({
            href: toPath(projectFile(id)),
            meta: STATUS_LABELS[status],
            title: name,
            details: <Chips names={listedStack(stack, index)} />,
          }))}
        />
      )}
    </>
  );
}
