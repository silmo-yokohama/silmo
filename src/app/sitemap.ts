// 仕様: OVW-quality
import type { MetadataRoute } from 'next';

import { getProfile } from '@/data/profile';
import { getProjects } from '@/data/projects';
import { getWorks } from '@/data/works';
import { listSiteUrls } from '@/domain/site-urls';

/** 最後に変わった日は持っていないので書かない。書くなら、本当の日付でなければ検索エンジンに無視される */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [works, projects, profile] = await Promise.all([getWorks(), getProjects(), getProfile()]);
  return listSiteUrls({ works, projects, profile }).map((url) => ({ url }));
}
