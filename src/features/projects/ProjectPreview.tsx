// 仕様: SCR-project
import type { ReactNode } from 'react';

import type { Project, ProjectStatus } from '@/domain/project';
import { formatPeriod } from '@/domain/year-month';

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: '動いている',
  paused: '休んでいる',
  archived: '終わった',
};

const external = (url: string) => (
  <a href={url} target="_blank" rel="noopener noreferrer">
    {url}
  </a>
);

export function ProjectPreview({ project }: { project: Project }) {
  const { status, period, purpose, links } = project;
  const facts: [string, ReactNode][] = [
    ['状態', status && STATUS_LABELS[status]],
    ['期間', period && formatPeriod(period)],
    ['目的', purpose],
    ['リポジトリ', links.repo && external(links.repo)],
    ['サイト', links.site && external(links.site)],
    [
      '技術',
      project.stack.length > 0 && (
        <ul className="chips">
          {project.stack.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      ),
    ],
  ];
  return (
    <>
      <h1>{project.name}</h1>
      {project.summary && <p className="lead">{project.summary}</p>}
      <dl className="facts">
        {facts.map(([name, value]) =>
          value ? (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
      {project.why && (
        <>
          <h2>作ったわけ</h2>
          <p>{project.why}</p>
        </>
      )}
    </>
  );
}
