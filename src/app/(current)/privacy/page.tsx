import type { Metadata } from 'next';

import Link from 'next/link';

import { DocumentPage } from '@/components/layout/document-page';
import { CLOUD_ADMIN_APP, PROFILE, SITE } from '@/lib/constants';
import { generateMetadata as genMeta } from '@/lib/seo/metadata';

export const metadata: Metadata = genMeta({
  title: 'プライバシーポリシー',
  description: `${SITE.name}（${PROFILE.name}）のサイトで集めている情報と、その使い道について。`,
  path: '/privacy',
});

/**
 * プライバシーポリシー
 * 集める情報や使うサービスを変えたら、本文と日付も一緒に直す
 */
export default function PrivacyPage() {
  return (
    <DocumentPage title="プライバシーポリシー" sub="Privacy" label="POLICY">
      <p>
        プライバシーポリシーって、後回しにしがちじゃないですか。私もそうでした。
        <br />
        このサイト（silmo.jp）でどんな情報を集めて、何に使っているかをまとめておきます。
      </p>

      <h2>運営者</h2>
      <p>清水陽平（SilMo）です。このサイトは、ひとりで運営しています。</p>

      <h2>お問い合わせフォームで受け取る情報</h2>
      <p>
        お名前、メールアドレス、件名、メッセージを受け取っています。使い道は、いただいた内容の確認と、お返事やその後のやりとりです。内容は、サイトの管理に使っている「microCMS」というサービスに保存されます。
      </p>
      <p>
        また、大量の送信を防ぐために、送信元の IP
        アドレスごとに送信回数を数えています。こちらは一時的なもので、保存はしていません。
      </p>

      <h2>アクセス解析</h2>
      <p>
        どのページが見られているかを知るために、「Google アナリティクス」を使っています。Cookie
        を使って、見たページ、ブラウザや端末の種類、おおまかな地域などの情報が Google
        に送られます。Cookie
        の期限は最長2年です。お問い合わせフォームに書いていただいた内容は送っていません。
      </p>
      <p>
        くわしくは
        <a
          href="https://policies.google.com/technologies/partner-sites?hl=ja"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google のサービスを使用するサイトやアプリから収集した情報の Google による使用
        </a>
        をご覧ください。止めたい場合は、ブラウザの Cookie を無効にするか、
        <a
          href="https://tools.google.com/dlpage/gaoptout?hl=ja"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google アナリティクス オプトアウト アドオン
        </a>
        をお使いください。
      </p>
      <p>
        サイトの使われ方を見直すために、「Microsoft
        Clarity」も組み込んでいます。動いているときは、クリックやスクロールなどの操作の記録が、Cookie
        などを使って Microsoft に送られます。くわしくは
        <a
          href="https://www.microsoft.com/privacy/privacystatement"
          target="_blank"
          rel="noopener noreferrer"
        >
          Microsoft のプライバシーに関する声明
        </a>
        をご覧ください。
      </p>

      <h2>サーバーの記録</h2>
      <p>
        このサイトは「Vercel」というサービスで動かしています。IP
        アドレス、アクセスした日時、ブラウザの種類などが、Vercel の側に記録されることがあります。
      </p>

      <h2>情報を渡す相手</h2>
      <p>
        ここまでに書いた microCMS、Google、Microsoft、Vercel
        は、サイトを動かしたり見直したりするために使っているサービスです。情報が日本の外のサーバーで扱われることもあります。
      </p>
      <p>
        それ以外の人や会社には、法律で求められた場合を除いて、ご本人の同意なしに渡しません。売ることもありません。
      </p>

      <h2>見たい、直したい、消したいとき</h2>
      <p>
        お問い合わせでいただいた情報を見たい、直したい、消したいという場合は、
        <Link href="/contact">お問い合わせフォーム</Link>
        からご連絡ください。ご本人だと確認できたら対応します。
      </p>

      <h2 id="cloud-admin-app">
        Google Cloud の管理に使っているアプリ「{CLOUD_ADMIN_APP.name}」について
      </h2>
      <p>
        自分の Google Cloud を、AI の Claude
        から管理するためのアプリです。使うのは私だけで、ほかの方には提供していません。
        {CLOUD_ADMIN_APP.notice}
      </p>
      <p>
        私の Google アカウントの許可を受けて、Google Cloud のプロジェクト、有効な API、API
        キーの一覧など、設定の情報を読み取ります。私が頼んだときは、設定の変更もします。使い道は
        Google Cloud の確認と整理だけで、広告には使いません。
      </p>
      <p>
        読み取った情報は、Claude を提供する Anthropic
        に渡り、会話の記録に残ります。それ以外には渡しませんし、売ることもありません。会話を消したあとの扱いは、
        <a href="https://www.anthropic.com/legal/privacy" target="_blank" rel="noopener noreferrer">
          Anthropic のプライバシーポリシー
        </a>
        のとおりです。
      </p>
      <p>許可は、Google アカウントの設定からいつでも取り消せます。</p>

      <h2>お問い合わせ先</h2>
      <p>
        このポリシーについてのご質問も、<Link href="/contact">お問い合わせフォーム</Link>
        からお願いします。
      </p>

      <h2>変更について</h2>
      <p>内容を変えたときは、このページを書き直して、下の日付を更新します。</p>
      <p>制定日：2026年12月22日</p>
    </DocumentPage>
  );
}
