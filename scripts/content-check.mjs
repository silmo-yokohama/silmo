/**
 * 確かめ用（main には入れない）。
 * ビルドでできたページと、公開中のコンテンツを、ビルドの記録に書き出す。
 * 鍵の値と、問い合わせは扱わない。
 */
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const LINE = 1800;

/** 1つの中身を、名前付きの行に分けて書き出す */
function emit(name, text) {
  const body = gzipSync(Buffer.from(text), { level: 9 }).toString('base64');
  const total = Math.ceil(body.length / LINE);
  for (let i = 0; i < total; i += 1) {
    console.log(`@@${name}@@${i + 1}/${total}@@${body.slice(i * LINE, (i + 1) * LINE)}`);
  }
}

/** フォルダの中の HTML を全部集める */
function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules' || name === '.git') return [];
    const path = join(dir, name);
    if (lstatSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

// Vercel の組み立てでは HTML が別のフォルダに移るので、部品のほかを全部探す
const files = htmlFiles('.');
console.log(`##html files=${files.length}`);
for (const file of files) emit(`html/${relative('.', file)}`, readFileSync(file, 'utf8'));

const base = `https://${process.env.MICROCMS_SERVICE_DOMAIN}.microcms.io/api/v1`;
const headers = { 'X-MICROCMS-API-KEY': process.env.MICROCMS_API_KEY ?? '' };
for (const api of ['careers', 'sandboxes', 'blogs']) {
  const res = await fetch(`${base}/${api}?limit=100`, { headers });
  console.log(`##${api} status=${res.status}`);
  if (res.ok) emit(`json/${api}.json`, await res.text());
}

// profile は、読めたかどうかと、入っている項目の数だけを出す
const profile = await fetch(`${base}/profile`, { headers });
const count = profile.ok ? Object.keys(await profile.json()).length : 0;
console.log(`##profile status=${profile.status} fields=${count}`);
