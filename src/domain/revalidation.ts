// 仕様: API-revalidate
/** サイトに出している microCMS の API。控えに付けるタグも同じ名前にしている。問い合わせ（contacts）は画面に出さない */
const SHOWN_APIS = ['careers', 'sandboxes', 'profile'];

/** 知らせの本文から、作り直すデータの名前を取り出す。読めない本文なら `null`、作り直すものがなければ空 */
export function readChangedApis(body: string): string[] | null {
  try {
    const { api }: { api?: unknown } = JSON.parse(body) ?? {};
    if (typeof api !== 'string' || api === '') return null;
    return SHOWN_APIS.filter((name) => name === api);
  } catch {
    return null;
  }
}
