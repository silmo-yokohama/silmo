// 仕様: SCR-terminal
import { CHANGELOG } from '@/data/changelog';
import { getProfile } from '@/data/profile';
import { getProjects } from '@/data/projects';
import { getWorks } from '@/data/works';
import { contactSource } from '@/domain/contact';
import {
  learningSource,
  projectSource,
  projectsSource,
  readmeSource,
  skillsSource,
  toSkillRows,
  workSource,
  worksSource,
} from '@/domain/documents';
import { changelogSource } from '@/domain/changelog';
import { listFiles } from '@/domain/files';
import type { Profile } from '@/domain/profile';
import {
  composeSource,
  DOCKERFILE_SOURCE,
  GITIGNORE_SOURCE,
  packageSource,
} from '@/domain/repository-files';
import { toYearMonth } from '@/domain/year-month';

/** 住所のないファイルのうち、リポジトリに見せるための設定ファイルの中身 */
export function virtualSources(
  profile: Profile,
  years: number,
  version: string,
): Record<string, string> {
  return {
    'CHANGELOG.md': changelogSource(CHANGELOG),
    'compose.yaml': composeSource(version),
    Dockerfile: DOCKERFILE_SOURCE,
    'package.json': packageSource(profile, years),
    '.gitignore': GITIGNORE_SOURCE,
  };
}

/** ページを作るまでの仮の中身 */
export const PLACEHOLDER_SOURCES = {
  'PRIVACY.md': '# PRIVACY\n\nプライバシーポリシー。\n\n本文は、このあと入れます。\n',
  'TERMS.md': '# TERMS\n\n利用規約。\n\n本文は、このあと入れます。\n',
} as const;

const isPlaceholder = (file: string): file is keyof typeof PLACEHOLDER_SOURCES =>
  Object.hasOwn(PLACEHOLDER_SOURCES, file);

/** 住所のあるファイルの名前を全部返す */
export async function listSourceFiles(): Promise<string[]> {
  const [works, projects] = await Promise.all([getWorks(), getProjects()]);
  return listFiles(works, projects).flatMap(({ file, path }) => (path === null ? [] : [file]));
}

/** ファイル1つのソース。画面の「ソース」と同じ関数で作るので、中身はずれない。なければ `null` */
export async function getSource(file: string): Promise<string | null> {
  if (isPlaceholder(file)) return PLACEHOLDER_SOURCES[file];
  const now = toYearMonth(new Date());
  switch (file) {
    case 'README.md':
      return readmeSource(await getProfile(), await getWorks(), now);
    case 'CONTACT.md':
      return contactSource();
    case 'works/README.md':
      return worksSource(await getWorks());
    case 'projects/README.md':
      return projectsSource(await getProjects());
    case 'skills.yml':
      return skillsSource(toSkillRows((await getProfile()).skills, await getWorks(), now));
    case 'learning.md':
      return learningSource((await getProfile()).learning);
  }
  const [, folder, id] = /^(works|projects)\/(.+)\.md$/.exec(file) ?? [];
  if (folder === 'works') {
    const work = (await getWorks()).find((item) => item.id === id);
    return work ? workSource(work) : null;
  }
  const project = (await getProjects()).find((item) => item.id === id);
  return project ? projectSource(project) : null;
}
