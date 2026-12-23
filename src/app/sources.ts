// 仕様: SCR-common, SCR-terminal, SCR-legal
// 設計: ARC-api, ARC-layers
import { CHANGELOG } from "@/data/changelog";
import { getProfile } from "@/data/profile";
import { getProjects } from "@/data/projects";
import { getWorks } from "@/data/works";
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
import { PRIVACY_SOURCE, TERMS_SOURCE } from "@/domain/legal";
import { toYearMonth } from "@/domain/year-month";

/** ID のないファイルのソース */
const SOURCES = new Map<string, () => Promise<string>>([
  [
    "README.md",
    async () => {
      const [profile, works] = await Promise.all([getProfile(), getWorks()]);
      return readmeSource(profile, works, CHANGELOG, toYearMonth(new Date()));
    },
  ],
  ["CONTACT.md", async () => contactSource()],
  ["works/README.md", async () => worksSource(await getWorks())],
  ["projects/README.md", async () => projectsSource(await getProjects())],
  [
    "skills.yml",
    async () => {
      const [{ skills }, works] = await Promise.all([getProfile(), getWorks()]);
      return skillsSource(skills, works, toYearMonth(new Date()));
    },
  ],
  ["learning.md", async () => learningSource((await getProfile()).learning)],
  ["PRIVACY.md", async () => PRIVACY_SOURCE],
  ["TERMS.md", async () => TERMS_SOURCE],
]);

/**
 * ファイル1つのソース。画面の「ソース」と `cat` の両方が、これを使う
 * @param file ツリーのファイルの道筋。`works/ec-renewal.md` の形
 * @returns ないファイルなら `undefined`
 */
export async function getSource(file: string): Promise<string | undefined> {
  const source = SOURCES.get(file);
  if (source) return source();

  const [, folder, id] = /^(works|projects)\/([^/]+)\.md$/.exec(file) ?? [];
  if (folder === "works") {
    const work = (await getWorks()).find((item) => item.id === id);
    return work && workSource(work);
  }
  if (folder === "projects") {
    const project = (await getProjects()).find((item) => item.id === id);
    return project && projectSource(project);
  }
  return undefined;
}
