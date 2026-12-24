// 仕様: SCR-common, SCR-terminal, SCR-agents, SCR-legal
// 設計: ARC-api, ARC-layers
import { CHANGELOG } from "@/data/changelog";
import { getProfile } from "@/data/profile";
import { getProject, getProjects } from "@/data/projects";
import { getWork, getWorks } from "@/data/works";
import { AGENTS_SOURCE } from "@/domain/agents";
import { contactSource } from "@/domain/contact";
import {
  learningSource,
  projectSource,
  projectsSource,
  readmeSource,
  skillsSource,
  workSource,
  worksSource,
} from "@/domain/documents";
import { FILES, toEntry } from "@/domain/files";
import { PRIVACY_SOURCE, TERMS_SOURCE } from "@/domain/legal";
import { toYearMonth } from "@/domain/year-month";

/** ID のないファイルのソース */
const SOURCES = new Map<string, () => Promise<string>>([
  [
    FILES.readme,
    async () => {
      const [profile, works] = await Promise.all([getProfile(), getWorks()]);
      return readmeSource(profile, works, CHANGELOG, toYearMonth(new Date()));
    },
  ],
  [FILES.contact, async () => contactSource()],
  [FILES.works, async () => worksSource(await getWorks())],
  [FILES.projects, async () => projectsSource(await getProjects())],
  [
    FILES.skills,
    async () => {
      const [{ skills }, works] = await Promise.all([getProfile(), getWorks()]);
      return skillsSource(skills, works, toYearMonth(new Date()));
    },
  ],
  [FILES.learning, async () => learningSource((await getProfile()).learning)],
  [FILES.privacy, async () => PRIVACY_SOURCE],
  [FILES.terms, async () => TERMS_SOURCE],
  [FILES.agents, async () => AGENTS_SOURCE],
]);

/**
 * ファイル1つのソース。画面の「ソース」と `cat` の両方が、これを使う
 * @param file ツリーのファイルの道筋。`works/ec-renewal.md` の形
 * @returns ないファイルなら `undefined`
 */
export async function getSource(file: string): Promise<string | undefined> {
  const source = SOURCES.get(file);
  if (source) return source();

  const entry = toEntry(file);
  if (entry?.folder === "works") {
    const work = await getWork(entry.id);
    return work && workSource(work);
  }
  if (entry?.folder === "projects") {
    const project = await getProject(entry.id);
    return project && projectSource(project);
  }
  return undefined;
}

/** あるはずのファイルのソース。なければ、つなぎ間違いなので止める */
export async function requireSource(file: string): Promise<string> {
  const source = await getSource(file);
  if (source === undefined) throw new Error(`${file} のソースがありません`);
  return source;
}
