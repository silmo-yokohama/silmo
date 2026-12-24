// 仕様: SCR-project
import type { Metadata } from "next";

import { getProject, getProjects } from "@/data/projects";
import { projectFile, toPath } from "@/domain/files";

import { MissingFile } from "../../MissingFile";
import { MISSING_METADATA, pageMetadata } from "../../page-metadata";
import { ProjectFile } from "../../ProjectFile";

type Props = PageProps<"/projects/[id]">;

export const generateStaticParams = async () =>
  (await getProjects()).map(({ id }) => ({ id }));

const findProject = async ({ params }: Props) => getProject((await params).id);

export async function generateMetadata(props: Props): Promise<Metadata> {
  const project = await findProject(props);
  if (!project) return MISSING_METADATA;
  const path = toPath(projectFile(project.id));
  return pageMetadata({
    title: project.name,
    path,
    description: project.summary,
    image: {
      url: `${path}/share.png`,
      alt: "コードエディタ風の画面に、個人開発の名前、期間、目的、使った技術が出ている",
    },
  });
}

export default async function ProjectPage(props: Props) {
  const project = await findProject(props);
  return project ? <ProjectFile project={project} eager /> : <MissingFile />;
}
