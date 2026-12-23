// 仕様: SCR-terminal, SCR-play
// 設計: ARC-layers
import { careerStart, countMonths } from "../experience";
import { countFreelanceYears, type Profile } from "../profile";
import { repositorySources } from "../repository-files";
import type { YearMonth } from "../year-month";
import type { TerminalData } from "./lines";

/**
 * コマンドの返事に使う分だけを選ぶ。全部のページでブラウザに送るので、使わない項目は入れない
 * @param now 今月
 */
export function toTerminalData(
  site: Pick<TerminalData, "files" | "works" | "projects" | "build"> & {
    profile: TerminalData["profile"] &
      Pick<Profile, "freelanceSince"> & {
        skills: readonly Pick<Profile["skills"][number], "name" | "level">[];
      };
  },
  now: YearMonth,
): TerminalData {
  const { files, works, projects, profile, build } = site;
  const periods = works.map(({ period }) => period);
  const career = {
    careerMonths: countMonths(periods, now),
    careerStart: careerStart(periods, now),
  };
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
    ...career,
    freelanceYears: countFreelanceYears(profile, now),
    sources: repositorySources({
      skills: profile.skills,
      ...career,
      version: build.version,
    }),
    build,
    branch: build.branch,
  };
}
