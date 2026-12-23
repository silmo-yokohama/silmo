// 仕様: SCR-common
// 設計: ARC-pages
import type { MetadataRoute } from "next";

import { getProjects } from "@/data/projects";
import { getWorks } from "@/data/works";
import { listPages } from "@/domain/files";
import { toSiteUrl } from "@/domain/site";

/** 住所のあるファイルの一覧から作るので、ページを足せばここにも出る。遊びのファイルと設定は入らない */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [works, projects] = await Promise.all([getWorks(), getProjects()]);
  return listPages(works, projects).map(({ path }) => ({
    url: toSiteUrl(path),
  }));
}
