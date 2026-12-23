// 仕様: OVW-quality
import { listFiles } from './files';
import type { Profile } from './profile';
import type { Project } from './project';
import { SITE } from './site';
import type { Work } from './work';

type Source = {
  works: readonly Work[];
  projects: readonly Project[];
  profile: Pick<Profile, 'learningOrigin'>;
};

const isReal = ({ origin }: { origin: string }) => origin !== 'sample';

/**
 * 検索エンジンに知らせる住所。ツリーと同じ一覧から作るので、ページを足せばここにも出る。
 * 架空の見本は入れない
 */
export function listSiteUrls({ works, projects, profile }: Source): string[] {
  return listFiles(works.filter(isReal), projects.filter(isReal)).flatMap(({ file, path }) =>
    path === null || (file === 'learning.md' && profile.learningOrigin === 'sample')
      ? []
      : [new URL(path, SITE.url).href],
  );
}
