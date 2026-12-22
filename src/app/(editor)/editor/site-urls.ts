// 仕様: OVW-quality
import { getProfile } from '@/data/profile';
import { getProjects } from '@/data/projects';
import { getWorks } from '@/data/works';
import { listFiles } from '@/domain/files';
import { SITE } from '@/lib/constants';

const isReal = ({ origin }: { origin: string }) => origin !== 'sample';

/**
 * 検索エンジンに知らせる住所。公開したあとの住所で返す。
 * ツリーと同じ一覧から作るので、ページを足せばここにも出る。架空の見本は入れない
 */
export async function listSiteUrls(): Promise<string[]> {
  const [works, projects, { learningOrigin }] = await Promise.all([
    getWorks(),
    getProjects(),
    getProfile(),
  ]);
  return listFiles(works.filter(isReal), projects.filter(isReal)).flatMap(({ file, path }) =>
    path === null || (file === 'learning.md' && learningOrigin === 'sample')
      ? []
      : [new URL(path, SITE.url).href],
  );
}
