// 仕様: SCR-projects
import { getProjects } from "@/data/projects";
import { FILES } from "@/domain/files";
import { ProjectList } from "@/features/projects/ProjectList";

import { FilePage } from "../FilePage";
import { fileMetadata } from "../page-metadata";

export const metadata = fileMetadata(
  FILES.projects,
  "個人で作っているアプリやサイトを並べています。",
);

export default async function ProjectsPage() {
  return (
    <FilePage file={FILES.projects} width="list">
      <ProjectList projects={await getProjects()} />
    </FilePage>
  );
}
