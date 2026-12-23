/**
 * 確かめ用（main には入れない）。
 * ビルドでできたページと、公開中のコンテンツを、ビルドの記録に書き出す。
 * 鍵の値と、問い合わせは扱わない。
 * 見比べの記録: 6回目は、経歴を1件（KINS）入れたあと。
 */
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';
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

/** 目に見える所だけにする。スクリプトと、組み立てるたびに名前が変わる部品の読み込みを外す */
function visible(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<link[^>]*>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(\?|&amp;)dpl=[^"&\s]*/g, '')
    .replace(/\/_next\/static\/[^"\s]*/g, '/_next/static/x');
}
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);

// 記録を読む道具は、大きい返事だけをファイルに保存する。そのための詰め物
for (let i = 0; i < 55; i += 1) console.log(`@@pad@@${'x'.repeat(LINE)}`);

// Vercel の組み立てでは HTML が別のフォルダに移るので、部品のほかを全部探す
const files = htmlFiles('.').map((file) => [relative('.', file).replace(/^.*(\/\$\/|server\/(app|pages)\/)/, ''), file]);
for (const [name, file] of files.sort()) {
  const html = visible(readFileSync(file, 'utf8'));
  console.log(`##page ${name} ${hash(html)} ${html.length}`);
}

const base = `https://${process.env.MICROCMS_SERVICE_DOMAIN}.microcms.io/api/v1`;
const headers = { 'X-MICROCMS-API-KEY': process.env.MICROCMS_API_KEY ?? '' };
for (const api of ['careers', 'sandboxes']) {
  const res = await fetch(`${base}/${api}?limit=100`, { headers });
  console.log(`##${api} status=${res.status}`);
  if (res.ok) emit(`json/${api}.json`, await res.text());
}

// profile は、サイト用のキーで読めた中身を、手元の確かめに使う
const profile = await fetch(`${base}/profile`, { headers });
const body = await profile.text();
console.log(`##profile status=${profile.status} fields=${profile.ok ? Object.keys(JSON.parse(body)).length : 0}`);
if (profile.ok) emit('json/profile.json', body);
/** 同じ取り方を5回くり返し、断られないかと、返事の大きさと、かかった時間を見る */
const NEW_FIELDS = 'id,start,end,title,client,industry,contract,role,phases,team_size,stack,summary,story,aside';
for (const [label, query] of [
  ['old-default', ''],
  ['old-limit100', 'limit=100'],
  ['new-fields', `fields=${NEW_FIELDS}&limit=100`],
]) {
  for (let i = 1; i <= 5; i += 1) {
    const t = Date.now();
    const res = await fetch(`${base}/careers?${query}`, { headers, cache: 'no-store' });
    const size = (await res.arrayBuffer()).byteLength;
    console.log(`##try ${label} ${i} status=${res.status} bytes=${size} ms=${Date.now() - t}`);
  }
}
console.log('##end');
