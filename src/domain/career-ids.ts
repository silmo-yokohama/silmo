// 仕様: SCR-common
// 設計: DAT-careers, DAT-eyecatch

/** 前の業務経歴の ID（左）と、今の ID（右）の対応表。microCMS のコンテンツ ID は、前の ID のまま。読むときと、前の住所の転送に使う */
export const CAREER_IDS: Readonly<Record<string, string>> = {
  nmvrh65kl: "agent-support-tool",
  binng39l7: "ec-operation",
  qvp82clx9j: "spec-simulator",
  "xagd8j-vo": "sales-support-app",
  "zg1-a_392": "internal-portal",
  vkl354tq87: "programming-teacher",
  ec43gpico: "corporate-site",
  "slpqh306-uu5": "engineer-dispatch",
  eoy_vpu1l70: "excel-tool",
  "7q69zb2-kw5": "finance-system",
};

/** `constructor` のような名前を取り違えないように、Map にする */
const NOW_IDS: ReadonlyMap<string, string> = new Map(
  Object.entries(CAREER_IDS),
);

/** microCMS のコンテンツ ID を、サイトで使う今の ID にする。表になければ、そのまま使う */
export const careerIdOf = (contentId: string): string =>
  NOW_IDS.get(contentId) ?? contentId;
