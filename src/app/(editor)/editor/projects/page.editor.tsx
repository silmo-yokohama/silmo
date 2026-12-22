// 仕様: SCR-projects
import { getProjects } from '@/data/projects';
import { projectsSource } from '@/domain/documents';
import { FileView } from '@/features/layout/FileView';
import { ProjectList } from '@/features/projects/ProjectList';

import { pageMetadata } from '../page-metadata';

export const metadata = pageMetadata('個人開発', '/projects', '個人開発の一覧。');

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <FileView source={projectsSource(projects)} language="markdown">
      <ProjectList projects={projects} />
    </FileView>
  );
}
