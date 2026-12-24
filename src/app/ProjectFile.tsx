// 仕様: SCR-project, SCR-projects
// 設計: ARC-layers
import { getProfile } from "@/data/profile";
import { projectFile } from "@/domain/files";
import type { Project } from "@/domain/project";
import {
  ProjectBody,
  ProjectHead,
  ProjectSide,
} from "@/features/projects/ProjectDetail";

import { ExtensionPage } from "./ExtensionPage";

type Props = {
  project: Project;
  /** いつも見えるページか。スマホでは隠すページなら、絵を先に読まない */
  eager: boolean;
};

/** 個人開発1件の詳細。1件のページと、PC の一覧のページに出す */
export async function ProjectFile({ project, eager }: Props) {
  const { handle } = await getProfile();
  return (
    <ExtensionPage
      file={projectFile(project.id)}
      head={<ProjectHead project={project} handle={handle} />}
      side={<ProjectSide project={project} />}
    >
      <ProjectBody project={project} eager={eager} />
    </ExtensionPage>
  );
}
