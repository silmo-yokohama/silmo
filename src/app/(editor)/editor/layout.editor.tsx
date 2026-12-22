// 仕様: SCR-common, SCR-terminal
import nextPackage from 'next/package.json';
import type { ReactNode } from 'react';

import { getProfile } from '@/data/profile';
import { getProjects } from '@/data/projects';
import { getWorks } from '@/data/works';
import { countCareerMonths } from '@/domain/documents';
import { toYears } from '@/domain/experience';
import { listFiles } from '@/domain/files';
import type { BuildInfo, TerminalData } from '@/domain/terminal/lines';
import { toYearMonth } from '@/domain/year-month';
import { EditorFrame } from '@/features/layout/EditorFrame';
import { SOCIAL_LINKS } from '@/lib/constants';

import sitePackage from '../../../../package.json';
import { VIRTUAL_SOURCES } from './sources';

const REPOSITORY_URL = `${SOCIAL_LINKS.github.url}/silmo`;

/** ビルドしたときの実際の値。Vercel の外では、分からないものは手元の値にする */
function getBuildInfo(): BuildInfo {
  return {
    version: sitePackage.version,
    framework: `Next.js ${nextPackage.version}`,
    branch: process.env.VERCEL_GIT_COMMIT_REF ?? 'local',
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local',
    deployedAt: process.env.BUILD_TIME ?? new Date().toISOString(),
  };
}

export default async function EditorLayout({ children }: { children: ReactNode }) {
  const [works, projects, profile] = await Promise.all([getWorks(), getProjects(), getProfile()]);
  // ブラウザに送る分を増やさないように、コマンドの返事に使う項目だけにする
  const data: TerminalData = {
    files: listFiles(works, projects),
    works: works.map(({ id, title, role, period }) => ({ id, title, role, period })),
    projects: projects.map(({ id, name, status, period, stack }) => ({
      id,
      name,
      status,
      period,
      stack,
    })),
    profile: { handle: profile.handle, title: profile.title },
    years: toYears(countCareerMonths(works, toYearMonth(new Date()))),
    build: getBuildInfo(),
  };
  return (
    <EditorFrame
      data={data}
      motd={profile.motd}
      virtualSources={VIRTUAL_SOURCES}
      links={{ repository: REPOSITORY_URL, social: SOCIAL_LINKS.twitter.url }}
    >
      {children}
    </EditorFrame>
  );
}
