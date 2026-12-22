import Link from 'next/link';

import { BlogCard } from '@/components/features/blog-card';
import { Hero } from '@/components/features/hero';
import { SandboxShowcase } from '@/components/features/sandbox-showcase';
import { Container } from '@/components/layout/container';
import { Section } from '@/components/layout/section';
import { Button } from '@/components/ui/button';
import { SectionTitle } from '@/components/ui/section-title';

import { CLOUD_ADMIN_APP } from '@/lib/constants';
import { getBlogs } from '@/lib/microcms/blogs';
import { getSandboxes } from '@/lib/microcms/sandboxes';
import { getPersonJsonLd, getWebSiteJsonLd } from '@/lib/seo/json-ld';

export const revalidate = 3600; // 1時間

/**
 * ホームページ
 * ヒーローセクション → サンドボックスショーケース → 最新ブログ → 自分専用アプリの説明を表示
 */
export default async function HomePage() {
  // microCMSからデータ取得（並行実行）
  const [blogsData, sandboxesData] = await Promise.all([
    getBlogs({ limit: 3 }).catch(() => null),
    getSandboxes({ limit: 6 }).catch(() => null),
  ]);

  return (
    <>
      {/* 構造化データ */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([getPersonJsonLd(), getWebSiteJsonLd()]),
        }}
      />

      {/* ヒーローセクション */}
      <Hero />

      {/* サンドボックスショーケース（メインコンテンツ） */}
      {sandboxesData?.contents.length ? (
        <SandboxShowcase sandboxes={sandboxesData.contents} />
      ) : null}

      {/* 最新ブログ */}
      <Section secondary>
        <Container>
          <SectionTitle sub="Blog">最新の記事</SectionTitle>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(blogsData?.contents ?? []).map((blog) => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/blog">
              <Button variant="outline">すべての記事を見る</Button>
            </Link>
          </div>
        </Container>
      </Section>

      {/* 自分専用アプリの説明（Google の OAuth アプリのホームページとして、用途とポリシーへのリンクが要る） */}
      <Section>
        <Container size="sm">
          <div className="rpg-box p-4">
            <span className="rpg-label">INFO</span>
            <p className="pt-1 text-sm leading-relaxed text-text-sub">
              自分の Google Cloud を Claude から管理する、自分専用のアプリ「{CLOUD_ADMIN_APP.name}
              」も動かしています。{CLOUD_ADMIN_APP.notice}Google のデータの扱いは、
              <Link href="/privacy" className="text-primary-light transition-colors hover:text-accent">
                プライバシーポリシー
              </Link>
              に書いています。
            </p>
          </div>
        </Container>
      </Section>
    </>
  );
}
