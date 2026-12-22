// 仕様: SCR-common
import type { ReactNode } from 'react';

import { getProjects } from '@/data/projects';
import { getWorks } from '@/data/works';
import { listFiles } from '@/domain/files';
import { EditorFrame, type BuildInfo } from '@/features/layout/EditorFrame';
import { SOCIAL_LINKS } from '@/lib/constants';

/** 遊びを入れるまでの仮の中身 */
const VIRTUAL_SOURCES = {
  'package.json': '{\n  "name": "silmo",\n  "description": "中身はこのあと作ります"\n}\n',
  '.gitignore': '# 中身はこのあと作ります\n',
};

const REPOSITORY_URL = `${SOCIAL_LINKS.github.url}/silmo`;

/** ビルドしたときの実際の値。Vercel の外では、分からないものは手元の値にする */
function getBuildInfo(): BuildInfo {
  return {
    branch: process.env.VERCEL_GIT_COMMIT_REF ?? 'local',
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local',
    deployedAt: new Date(process.env.BUILD_TIME ?? Date.now()).toLocaleString('ja-JP', {
      timeZone: 'Asia/Tokyo',
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
  };
}

export default async function EditorLayout({ children }: { children: ReactNode }) {
  const [works, projects] = await Promise.all([getWorks(), getProjects()]);
  return (
    <EditorFrame
      files={listFiles(works, projects)}
      virtualSources={VIRTUAL_SOURCES}
      links={{ repository: REPOSITORY_URL, social: SOCIAL_LINKS.twitter.url }}
      build={getBuildInfo()}
    >
      {children}
    </EditorFrame>
  );
}
