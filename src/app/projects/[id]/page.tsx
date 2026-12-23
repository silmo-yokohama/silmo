// 仕様: SCR-project
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getProjects } from '@/data/projects';
import { projectSource } from '@/domain/documents';
import { projectDescription } from '@/domain/share';
import { FileView } from '@/features/layout/FileView';
import { ProjectPreview } from '@/features/projects/ProjectPreview';
import { pageMetadata } from '@/features/share/page-metadata';


type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getProjects()).map(({ id }) => ({ id }));
}

async function findProject({ params }: Props) {
  const { id } = await params;
  return (await getProjects()).find((project) => project.id === id) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const project = await findProject(props);
  return pageMetadata({
    title: project.name,
    path: `/projects/${project.id}`,
    description: projectDescription(project),
    hidden: project.origin === 'sample',
    image: {
      path: `/projects/${project.id}/share.png`,
      alt: 'コードエディタ風の画面に、個人開発の名前と、使った技術が出ている',
    },
  });
}

export default async function ProjectPage(props: Props) {
  const project = await findProject(props);
  return (
    <FileView source={projectSource(project)} language="markdown" origin={project.origin}>
      <ProjectPreview project={project} />
    </FileView>
  );
}
