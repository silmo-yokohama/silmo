// 仕様: SCR-projects
import { getProjects } from '@/data/projects';
import { projectsSource } from '@/domain/documents';
import { FileView } from '@/features/layout/FileView';
import { ProjectList } from '@/features/projects/ProjectList';
import { pageMetadata } from '@/features/share/page-metadata';


export const metadata = pageMetadata({
  title: '個人開発',
  path: '/projects',
  description: '個人で作っているアプリやサイトの一覧です。',
});

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <FileView source={projectsSource(projects)} language="markdown">
      <ProjectList projects={projects} />
    </FileView>
  );
}
