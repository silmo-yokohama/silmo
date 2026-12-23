// 仕様: SCR-projects
import { getProjects } from "@/data/projects";
import { ProjectList } from "@/features/projects/ProjectList";

import { FilePage } from "../FilePage";
import { fileMetadata } from "../page-metadata";

const FILE = "projects/README.md";

export const metadata = fileMetadata(
  FILE,
  "個人で作っているアプリやサイトを並べています。",
);

export default async function ProjectsPage() {
  return (
    <FilePage file={FILE} width="list">
      <ProjectList projects={await getProjects()} />
    </FilePage>
  );
}
