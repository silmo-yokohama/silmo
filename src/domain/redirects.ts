// 仕様: SCR-redirects

/** 恒久的な転送。Next.js の設定の `redirects` にそのまま渡す */
export type Redirect = { source: string; destination: string; permanent: true };

/**
 * 前の業務経歴の ID と、今の ID。microCMS で ID を変えたら、ここに足す。
 * ない ID は、業務経歴の一覧へ送る
 */
const CAREER_IDS: Record<string, string> = {};

const to = (source: string, destination: string): Redirect => ({
  source,
  destination,
  permanent: true,
});

/** 前のサイトの住所から、今の住所へ。上から順に当てるので、対応表を一覧への転送より先に置く */
export function redirects(careerIds: Record<string, string> = CAREER_IDS): Redirect[] {
  return [
    to('/about', '/'),
    ...Object.entries(careerIds).map(([before, now]) => to(`/career/${before}`, `/works/${now}`)),
    to('/career/:id*', '/works'),
    to('/sandbox/:id*', '/projects/:id*'),
    to('/blog/:slug*', '/'),
  ];
}
