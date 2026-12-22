// 仕様: SCR-common, SCR-terminal
import nextPackage from 'next/package.json';
import type { ReactNode } from 'react';

import { CHANGELOG } from '@/data/changelog';
import { getProfile } from '@/data/profile';
import { getProjects } from '@/data/projects';
import { getWorks } from '@/data/works';
import { countCareerMonths } from '@/domain/documents';
import { toYears } from '@/domain/experience';
import { listFiles } from '@/domain/files';
import type { BuildInfo, TerminalData } from '@/domain/terminal/lines';
import type { Origin } from '@/domain/work';
import { toYearMonth } from '@/domain/year-month';
import { EditorFrame } from '@/features/layout/EditorFrame';
import { SOCIAL_LINKS } from '@/lib/constants';

import sitePackage from '../../../../package.json';
import { virtualSources } from './sources';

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

/** 一覧だけを見た人が実績と取り違えないように、見本には印を付ける */
function markSample(name: string, origin: Origin): string {
  return origin === 'sample' ? `${name}（見本）` : name;
}

export default async function EditorLayout({ children }: { children: ReactNode }) {
  const [allWorks, allProjects, profile] = await Promise.all([
    getWorks(),
    getProjects(),
    getProfile(),
  ]);
  // ブラウザに送る分を増やさないように、コマンドの返事に使う項目だけにする
  const works = allWorks.map(({ id, origin, title, role, period }) => ({
    id,
    title: markSample(title, origin),
    role,
    period,
  }));
  const projects = allProjects.map(({ id, origin, name, status, period, stack }) => ({
    id,
    name: markSample(name, origin),
    status,
    period,
    stack,
  }));
  const years = toYears(countCareerMonths(allWorks, toYearMonth(new Date())));
  const build = getBuildInfo();
  const data: Omit<TerminalData, 'branch'> = {
    files: listFiles(works, projects),
    works,
    projects,
    profile: { handle: profile.handle, title: profile.title },
    years,
    freelanceYears: new Date().getFullYear() - profile.freelanceSince,
    build,
    changelog: CHANGELOG,
  };
  return (
    <EditorFrame
      data={data}
      motd={profile.motd}
      virtualSources={virtualSources(profile, years, build.version)}
      links={{ repository: REPOSITORY_URL, social: SOCIAL_LINKS.twitter.url }}
    >
      {children}
    </EditorFrame>
  );
}
