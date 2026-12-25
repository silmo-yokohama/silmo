// 設計: ARC-pages

/** サーバーとブラウザが、読んだ中身を控えておく秒数。ブラウザだけが長いと、サーバーより古い中身を出し続ける */
export const CACHE_SECONDS = 60 * 60;
