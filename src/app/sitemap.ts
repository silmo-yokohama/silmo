// 仕様: SCR-common, SCR-learning
// 設計: ARC-pages
import type { MetadataRoute } from "next";

import { getProfile } from "@/data/profile";
import { getProjects } from "@/data/projects";
import { getWorks } from "@/data/works";
import { listPages } from "@/domain/files";
import { hasLearning } from "@/domain/profile";
import { toSiteUrl } from "@/domain/site";

/** 住所のあるファイルの一覧から作るので、ページを足せばここにも出る。遊びのファイルと設定、1件もない学習の記録は入らない */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [works, projects, profile] = await Promise.all([
    getWorks(),
    getProjects(),
    getProfile(),
  ]);
  const pages = listPages(works, projects, hasLearning(profile));
  return pages.map(({ path }) => ({
    url: toSiteUrl(path),
  }));
}
