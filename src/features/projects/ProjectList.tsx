// 仕様: SCR-projects
import Link from 'next/link';

import { toHref } from '@/domain/files';
import type { Project } from '@/domain/project';

import { STATUS_LABELS } from './ProjectPreview';

export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <>
      <h1>projects</h1>
      <p>個人開発。</p>
      <ul className="entry-list">
        {projects.map((project) => (
          <li key={project.id}>
            <Link href={toHref(`/projects/${project.id}`)} scroll={false}>
              <span className="entry-meta">
                {project.status ? STATUS_LABELS[project.status] : (project.purpose ?? '')}
              </span>
              <span className="entry-title">
                {project.name}
                {project.origin === 'sample' && <span className="sample-mark">見本</span>}
              </span>
              <span className="entry-sub">{project.stack.join('、')}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
