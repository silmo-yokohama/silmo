// 仕様: SCR-play
import type { Profile } from './profile';

/** 日本語の入った名前。英数字だけを残すと `ai` になり、実在する別の部品と同じ名前になる */
const PACKAGE_NAMES: Record<string, string> = { AIコードレビュー: 'ai-code-review' };

/** スキルの名前を、パッケージの名前の書き方にする。例: `Git / GitHub` は `git-github` */
const toPackageName = (skill: string) =>
  PACKAGE_NAMES[skill] ??
  skill
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/^-|-$/g, '');

/** この段階までのスキルは、まだ正式版と言えないので beta にする */
const BETA_LEVEL = 2;

/** 持ち主をパッケージに見立てた package.json。版は経験年数、dependencies の版はスキルの段階 */
export function packageSource({ skills }: Pick<Profile, 'skills'>, years: number): string {
  const manifest = {
    name: 'silmo',
    version: `${years}.0.0`,
    description: `Webのフロントを${years}年メンテされ続けているエンジニア`,
    homepage: 'https://silmo.jp',
    license: '要相談',
    scripts: {
      start: 'docker compose up -d',
      deploy: 'test $(date +%u) -ne 5',
      hire: 'open https://silmo.jp/contact',
    },
    dependencies: Object.fromEntries(
      skills.map(({ name, level }) => [
        toPackageName(name),
        level <= BETA_LEVEL ? `${level}.0.0-beta` : `^${level}.0.0`,
      ]),
    ),
    peerDependencies: { 野球: '*', カクテル: '>=1', 料理: '*', 猫: '1.x' },
    engines: { 睡眠: '>=7' },
  };
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

/** 起動演出（`upLines`）に出る名前と、同じサービス、ボリューム、ネットワークになる */
export const composeSource = (
  version: string,
) => `# 下のターミナルで docker compose up -d すると立ち上がります
name: silmo

services:
  silmo:
    build: .
    image: silmo:${version}
    container_name: silmo
    # 休みの日は止まります
    restart: unless-stopped
    environment:
      TZ: Asia/Tokyo
      # 横浜です。東京ではありません
      CITY: Yokohama
    volumes:
      - career:/home/silmo/yokohama
    healthcheck:
      test: [CMD, curl, -f, http://localhost/genki]
      interval: 3h

volumes:
  # down しても消えません。経歴なので
  career:
`;

export const DOCKERFILE_SOURCE = `# 会社員の層。もう見えないけど、この上に全部載っています
FROM kaisha:2008 AS base
RUN learn c++

# フリーランスの層
FROM base
ENV BOSS=""
RUN learn html css javascript && \\
    learn vue nuxt react next && \\
    learn --again css

WORKDIR /home/silmo/yokohama
COPY README.md skills.yml works/ projects/ ./
# COPY .nda ./  守秘義務があるので入れません

USER silmo
EXPOSE 443
# 飲んだ翌朝はunhealthyになります
HEALTHCHECK --interval=3h CMD curl -f http://localhost/genki || exit 1
CMD ["sh"]
`;

export const GITIGNORE_SOURCE = `# 見せられないもの
.nda
.env
client-names/

# 見せたくないもの
src/2008/
*.xls
*_最終*

# 記憶にないもの
ゆうべの二次会/

# 入れても動かないもの
deploy/friday/

# 重いもの
node_modules/
*.psd
`;

/** 住所のないファイルのうち、リポジトリに見せるための設定ファイルの中身 */
export function virtualSources(
  profile: Profile,
  years: number,
  version: string,
): Record<string, string> {
  return {
    'compose.yaml': composeSource(version),
    Dockerfile: DOCKERFILE_SOURCE,
    'package.json': packageSource(profile, years),
    '.gitignore': GITIGNORE_SOURCE,
  };
}
