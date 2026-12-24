// 仕様: SCR-extensions
// 設計: ARC-layers
import { getProfile } from "@/data/profile";
import { getProjects } from "@/data/projects";
import { getWorks } from "@/data/works";
import { toExtensions } from "@/domain/extensions";
import { toYearMonth } from "@/domain/year-month";

/** 拡張機能の一覧に出すもの。左の列と、スマホの一覧のページの両方が使う */
export async function getExtensions() {
  const [works, projects, { handle }] = await Promise.all([
    getWorks(),
    getProjects(),
    getProfile(),
  ]);
  return toExtensions(works, projects, {
    handle,
    now: toYearMonth(new Date()),
  });
}
