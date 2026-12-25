// 仕様: SCR-common
// 設計: ARC-pages
import { CAREER_IDS } from "./career-ids";

/** 恒久的な転送（308）。Next.js の設定の `redirects` にそのまま渡す */
type Redirect = { source: string; destination: string; permanent: true };

const to = (source: string, destination: string): Redirect => ({
  source,
  destination,
  permanent: true,
});

/** 前のサイトの住所から、今の住所へ送る。上から順に当たるので、対応表を `/career/:id` より先に置く。表にない ID は、業務経歴の一覧へ送る */
export function redirects(careerIds = CAREER_IDS): Redirect[] {
  return [
    to("/about", "/"),
    to("/career", "/works"),
    ...Object.entries(careerIds).map(([before, now]) =>
      to(`/career/${before}`, `/works/${now}`),
    ),
    to("/career/:id", "/works"),
    to("/sandbox", "/projects"),
    to("/sandbox/:id", "/projects/:id"),
    to("/blog", "/"),
    to("/blog/:slug", "/"),
  ];
}
