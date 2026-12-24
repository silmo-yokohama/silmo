// 仕様: SCR-play
// 設計: ARC-layers
import { toYears } from "./experience";
import { baseName, FILES, type PlayFileName, toPath } from "./files";
import type { Profile } from "./profile";
import { SITE_URL, toSiteUrl } from "./site";
import { CONTAINER_NAME, UP_COMMAND, WORKING_FOLDER } from "./terminal/lines";

/** package.json の説明に使う、持ち主の拠点と肩書き */
type Owner = Pick<Profile, "location" | "title">;

/**
 * 持ち主の好きなもの。`latest` は新しいものが出るたびに遊ぶシリーズ、`1.0.0` は初代に固定、
 * `>=` は好きになった年からずっと、きなこの版は誕生日
 */
const FAVORITES = {
  "@baseball/dena-baystars": ">=1998.0.0",
  "@basketball/yokohama-excellence": ">=2024.0.0",
  "@games/7-days-to-die": "latest",
  "@games/dragon-quest": "latest",
  "@games/kirby": "latest",
  "@games/monster-hunter": "latest",
  "@games/pokemon": "1.0.0",
  "@games/ryu-ga-gotoku": "latest",
  "@games/xenoblade": "latest",
  "@games/zelda": "latest",
  "@my-cat/kinako": "2019.9.3",
  cooking: "beta",
};

/** 持ち主をパッケージに見立てた package.json。版は経験年数、dependencies は好きなもの */
export function packageSource(
  { location, title }: Owner,
  years: number,
): string {
  const manifest = {
    name: "silmo",
    version: `${years}.0.0`,
    description: `${location}の${title}`,
    author: "Yohei Shimizu",
    homepage: SITE_URL,
    license: `SEE LICENSE IN ${baseName(FILES.contact)}`,
    scripts: {
      start: UP_COMMAND,
      contact: `open ${toSiteUrl(toPath(FILES.contact))}`,
    },
    dependencies: FAVORITES,
  };
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

/** 起動演出（`upLines`）に出る名前と、同じサービス、ボリューム、ネットワークになる */
export const composeSource = (version: string) => `name: ${CONTAINER_NAME}

services:
  ${CONTAINER_NAME}:
    build: .
    image: ${CONTAINER_NAME}:${version}
    container_name: ${CONTAINER_NAME}
    tty: true
    restart: unless-stopped
    volumes:
      - career:${WORKING_FOLDER}

volumes:
  career:
`;

const dockerfile = `FROM node:24-alpine
RUN adduser -D silmo
WORKDIR ${WORKING_FOLDER}
COPY . .
USER silmo
CMD ["sh"]
`;

const gitignore = `# 見せちゃいけないもの
.privacy.env

# 見られたくないもの
src/my-first-code/
school-days/poem.txt
nomikai/error.log
`;

/** いつも同じ中身の設定ファイルの、道筋と中身 */
export const FIXED_CONFIGS = {
  [FILES.dockerfile]: dockerfile,
  [FILES.gitignore]: gitignore,
} satisfies Partial<Record<PlayFileName, string>>;

/** サイトの中身を入れて作るものの、道筋と中身 */
export function repositorySources(site: {
  owner: Owner;
  careerMonths: number;
  version: string;
}): Record<string, string> {
  return {
    [FILES.package]: packageSource(site.owner, toYears(site.careerMonths)),
    [FILES.compose]: composeSource(site.version),
  } satisfies Partial<Record<PlayFileName, string>>;
}
