// 仕様: SCR-terminal
// 設計: ARC-layers
import { countMonths } from "../experience";
import type { YearMonth } from "../year-month";
import type { TerminalData } from "./lines";

/**
 * コマンドの返事に使う分だけを選ぶ。全部のページでブラウザに送るので、使わない項目は入れない
 * @param now 今月
 */
export function toTerminalData(
  site: Omit<TerminalData, "careerMonths">,
  now: YearMonth,
): TerminalData {
  const { files, works, projects, profile, build } = site;
  return {
    files,
    works: works.map(({ id, title, role, period }) => ({
      id,
      title,
      role,
      period,
    })),
    projects: projects.map(({ id, name, status, period, stack }) => ({
      id,
      name,
      status,
      period,
      stack,
    })),
    profile: {
      handle: profile.handle,
      title: profile.title,
      motd: profile.motd,
    },
    careerMonths: countMonths(
      works.map(({ period }) => period),
      now,
    ),
    build,
  };
}
