// 仕様: SCR-play
// 設計: ARC-layers
import { toYears } from "./experience";
import { FILES, type PlayFileName, toPath } from "./files";
import type { Skill } from "./profile";
import { SITE_URL, toSiteUrl } from "./site";
import { CONTAINER_NAME, WORKING_FOLDER } from "./terminal/lines";
import type { YearMonth } from "./year-month";

/** package.json に並べるスキル */
type PackageSkill = Pick<Skill, "name" | "level">;

/**
 * スキルの名前を、パッケージの名前の書き方にする。例: `Git / GitHub` は `git-github`。
 * 日本語は残す。英数字だけにすると、`AIコードレビュー` が `ai` という別の部品の名前に化けるため
 */
const toPackageName = (skill: string) =>
  skill
    .toLowerCase()
    .replace(/[^\p{L}\p{N}.+#]+/gu, "-")
    .replace(/^-|-$/g, "");

/** この段階までのスキルは、まだ正式版と言えないので beta にする */
const BETA_LEVEL = 2;

/** 持ち主をパッケージに見立てた package.json。版は経験年数、dependencies の版はスキルの段階 */
export function packageSource(
  skills: readonly PackageSkill[],
  years: number,
): string {
  const manifest = {
    name: "silmo",
    version: `${years}.0.0`,
    description: `Webのフロントを${years}年メンテされ続けているエンジニア`,
    homepage: SITE_URL,
    license: "要相談",
    scripts: {
      start: "docker compose up -d",
      deploy: "test $(date +%u) -ne 5",
      hire: `open ${toSiteUrl(toPath(FILES.contact))}`,
    },
    dependencies: Object.fromEntries(
      skills.map(({ name, level }) => [
        toPackageName(name),
        level <= BETA_LEVEL ? `${level}.0.0-beta` : `^${level}.0.0`,
      ]),
    ),
    peerDependencies: { 野球: "*", バスケ: "*", 料理: "*", 猫: "1.x" },
    engines: { 睡眠: ">=7" },
  };
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

/** 起動演出（`upLines`）に出る名前と、同じサービス、ボリューム、ネットワークになる */
export const composeSource = (
  version: string,
) => `# 下のターミナルで docker compose up -d すると立ち上がります
name: ${CONTAINER_NAME}

services:
  ${CONTAINER_NAME}:
    build: .
    image: ${CONTAINER_NAME}:${version}
    container_name: ${CONTAINER_NAME}
    # 休みの日は止まります
    restart: unless-stopped
    environment:
      TZ: Asia/Tokyo
      # 横浜です。東京ではありません
      CITY: Yokohama
    volumes:
      - career:${WORKING_FOLDER}
    healthcheck:
      test: [CMD, curl, -f, http://localhost/genki]
      interval: 3h

volumes:
  # down しても消えません。経歴なので
  career:
`;

/** `year` は、会社員として働き始めた年 */
const dockerfileSource = (
  year: string,
) => `# 会社員の層。もう見えないけど、この上に全部載っています
FROM kaisha:${year} AS base
RUN learn c++

# フリーランスの層
FROM base
ENV BOSS=""
RUN learn html css javascript && \\
    learn vue nuxt react next && \\
    learn --again css

WORKDIR ${WORKING_FOLDER}
COPY README.md skills.yml works/ projects/ ./
# COPY .nda ./  守秘義務があるので入れません

USER silmo
EXPOSE 443
# 寝不足だとunhealthyになります
HEALTHCHECK --interval=3h CMD curl -f http://localhost/genki || exit 1
CMD ["sh"]
`;

/** `year` は、会社員として働き始めた年 */
const gitignoreSource = (year: string) => `# 見せられないもの
.nda
.env
client-names/

# 見せたくないもの
src/${year}/
*.xls
*_最終*

# 記憶にないもの
test2のコピー/

# 入れても動かないもの
deploy/friday/

# 重いもの
node_modules/
*.psd
`;

/** サイトの中身を入れて作るものの、道筋と中身 */
export function repositorySources(site: {
  skills: readonly PackageSkill[];
  careerMonths: number;
  careerStart: YearMonth;
  version: string;
}): Record<string, string> {
  const firstYear = site.careerStart.slice(0, 4);
  return {
    [FILES.package]: packageSource(site.skills, toYears(site.careerMonths)),
    [FILES.compose]: composeSource(site.version),
    [FILES.dockerfile]: dockerfileSource(firstYear),
    [FILES.gitignore]: gitignoreSource(firstYear),
  } satisfies Partial<Record<PlayFileName, string>>;
}
