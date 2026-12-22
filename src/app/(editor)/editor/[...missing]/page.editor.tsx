// 仕様: SCR-notfound
import { notFound } from 'next/navigation';

/** どのファイルにも当たらない住所を、枠の中の「見つからない」に送る */
export default function MissingPage() {
  notFound();
}
