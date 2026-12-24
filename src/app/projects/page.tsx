// 仕様: SCR-projects
import { getProjects } from "@/data/projects";
import { FILES } from "@/domain/files";

import { EntryListPage } from "../EntryListPage";
import { fileMetadata } from "../page-metadata";
import { ProjectFile } from "../ProjectFile";

export const metadata = fileMetadata(
  FILES.projects,
  "個人で作っているアプリやサイトを並べています。",
);

export default async function ProjectsPage() {
  const [first] = await getProjects();
  return (
    <EntryListPage folder="projects" folded={["works"]}>
      {first && <ProjectFile project={first} eager={false} />}
    </EntryListPage>
  );
}
