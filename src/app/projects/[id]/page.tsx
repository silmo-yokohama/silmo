// 仕様: SCR-project
import type { Metadata } from "next";

import { getProjects } from "@/data/projects";
import { projectFile, toPath } from "@/domain/files";
import { ProjectPreview } from "@/features/projects/ProjectPreview";

import { FilePage } from "../../FilePage";
import { MissingFile } from "../../MissingFile";
import { MISSING_METADATA, pageMetadata } from "../../page-metadata";

type Props = PageProps<"/projects/[id]">;

export const generateStaticParams = async () =>
  (await getProjects()).map(({ id }) => ({ id }));

async function findProject({ params }: Props) {
  const { id } = await params;
  return (await getProjects()).find((project) => project.id === id);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const project = await findProject(props);
  if (!project) return MISSING_METADATA;
  return pageMetadata({
    title: project.name,
    path: toPath(projectFile(project.id)),
    description: project.summary,
  });
}

export default async function ProjectPage(props: Props) {
  const project = await findProject(props);
  if (!project) return <MissingFile />;
  return (
    <FilePage file={projectFile(project.id)} width="entry">
      <ProjectPreview project={project} />
    </FilePage>
  );
}
