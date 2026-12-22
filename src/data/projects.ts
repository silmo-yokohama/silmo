// 設計: DAT-sandboxes
import type { Project } from '@/domain/project';

import { SANDBOX_FIELDS, toProject, type SandboxContent } from './convert';
import { fetchList, hasMicrocms } from './microcms';
import { SAMPLE_PROJECT } from './samples';

/** 個人開発を新しく公開した順に返す。最後に見本を1件足す */
export async function getProjects(): Promise<Project[]> {
  const contents = hasMicrocms()
    ? await fetchList<SandboxContent>('sandboxes', {
        fields: SANDBOX_FIELDS,
        orders: '-publishedAt',
      })
    : [];
  return [...contents.map(toProject), SAMPLE_PROJECT];
}
