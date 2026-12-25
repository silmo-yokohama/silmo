// 仕様: SCR-notfound
// 設計: ARC-pages
import { MissingFile } from "../MissingFile";
import { MISSING_METADATA } from "../page-metadata";

export const metadata = MISSING_METADATA;

/** 先に作っておく住所はない。空の一覧でも、置いておくと、開かれたページを控えに残す */
export const generateStaticParams = () => [];

/**
 * ほかのどのページにも当たらない住所。
 * これがないと Next.js の決まった404の画面になり、そこからファイルを開くと画面ごと読み直すので、ふつうのページにする
 */
export default MissingFile;
