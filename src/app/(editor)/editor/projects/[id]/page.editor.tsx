// 仕様: SCR-project
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getProjects } from '@/data/projects';
import { projectSource } from '@/domain/documents';
import { FileView } from '@/features/layout/FileView';
import { ProjectPreview } from '@/features/projects/ProjectPreview';

import { pageMetadata } from '../../page-metadata';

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
  return pageMetadata(project.name, `/projects/${project.id}`, project.summary);
}

export default async function ProjectPage(props: Props) {
  const project = await findProject(props);
  return (
    <FileView source={projectSource(project)} language="markdown" origin={project.origin}>
      <ProjectPreview project={project} />
    </FileView>
  );
}
