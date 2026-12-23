// 仕様: OVW-quality

/** 1回の通信の失敗で組み立てを止めないように、試す回数 */
const TRIES = 3;
/** 1回に待つ上限（ミリ秒） */
const TIMEOUT = 10_000;

async function get(url: string): Promise<Response> {
  const response = await fetch(url, {
    cache: 'force-cache',
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) throw new Error(`${response.status} が返りました`);
  return response;
}

async function download(family: string, weight: number, text: string): Promise<ArrayBuffer> {
  const query = new URLSearchParams({ family: `${family}:wght@${weight}`, text });
  const css = await (await get(`https://fonts.googleapis.com/css2?${query}`)).text();
  const url = /src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('truetype'\)/.exec(
    css,
  )?.[1];
  if (!url) throw new Error('フォントの住所がありません');
  return (await get(url)).arrayBuffer();
}

/**
 * Google Fonts から、使う文字だけに絞ったフォントを取る。日本語のフォントは丸ごとだと数MBになるため。
 * 取るのはサーバーで、画像を作るときだけ。何度か試してもだめなら投げる（文字の欠けた画像を残さないため）
 */
export async function loadFont(family: string, weight: number, text: string): Promise<ArrayBuffer> {
  let cause: unknown;
  for (let i = 0; i < TRIES; i += 1) {
    try {
      return await download(family, weight, text);
    } catch (error) {
      cause = error;
    }
  }
  throw new Error(`共有用の画像のフォントを取れません: ${family}`, { cause });
}
