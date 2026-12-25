// 仕様: SCR-projects
import { getProject } from "@/data/projects";
import { FILES } from "@/domain/files";

import { EntryListPage } from "../EntryListPage";
import { fileMetadata } from "../page-metadata";
import { ProjectFile } from "../ProjectFile";

export const metadata = fileMetadata(
  FILES.projects,
  "個人で作っているアプリやサイトを並べています。",
);

async function detail(id: string) {
  const project = await getProject(id);
  return project && <ProjectFile project={project} eager={false} />;
}

export default function ProjectsPage() {
  return <EntryListPage folder="projects" folded={["works"]} detail={detail} />;
}
