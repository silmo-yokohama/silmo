import type { Metadata } from 'next';

import Link from 'next/link';

import { DocumentPage } from '@/components/layout/document-page';
import { CLOUD_ADMIN_APP, PROFILE, SITE } from '@/lib/constants';
import { generateMetadata as genMeta } from '@/lib/seo/metadata';

export const metadata: Metadata = genMeta({
  title: '利用規約',
  description: `${SITE.name}（${PROFILE.name}）のサイトとアプリを使うときの決まりについて。`,
  path: '/terms',
});

/**
 * 利用規約
 * Google の OAuth アプリの本番公開で、ポリシーとあわせてリンクが要る
 */
export default function TermsPage() {
  return (
    <DocumentPage title="利用規約" sub="Terms" label="TERMS">
      <p>このサイト（silmo.jp）を見るときの決まりです。むずかしいことは書いていません。</p>

      <h2>サイトの使い方</h2>
      <p>
        自由にご覧ください。リンクもご自由にどうぞ。文章、画像、デザインの無断転載はご遠慮ください。
      </p>

      <h2>内容について</h2>
      <p>
        書いたときに確かめてはいますが、まちがいや、古くなった内容が残っていることもあります。サイトの内容を使って困ったことが起きても、責任は負いかねます。予告なく内容を変えたり、公開をやめたりすることもあります。
      </p>

      <h2 id="cloud-admin-app">アプリ「{CLOUD_ADMIN_APP.name}」について</h2>
      <p>
        自分の Google Cloud を、AI の Claude
        から管理するためのアプリです。使うのは運営者の私だけで、ほかの方には提供していません。
        {CLOUD_ADMIN_APP.notice}
      </p>

      <h2>個人情報の扱い</h2>
      <p>
        <Link href="/privacy">プライバシーポリシー</Link>にまとめています。
      </p>

      <h2>お問い合わせ先</h2>
      <p>
        <Link href="/contact">お問い合わせフォーム</Link>からお願いします。
      </p>

      <h2>変更について</h2>
      <p>内容を変えたときは、このページを書き直して、下の日付を更新します。</p>
      <p>制定日：2026年12月22日</p>
    </DocumentPage>
  );
}
