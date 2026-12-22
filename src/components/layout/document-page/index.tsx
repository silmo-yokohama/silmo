import { Container } from '@/components/layout/container';
import { Section } from '@/components/layout/section';
import { SectionTitle } from '@/components/ui/section-title';

type DocumentPageProps = {
  children: React.ReactNode;
  /** ページの見出し */
  title: string;
  /** 英語サブテキスト */
  sub: string;
  /** 本文の枠に付けるラベル */
  label: string;
};

/**
 * 文章だけのページ（プライバシーポリシー、利用規約）の共通の枠
 * 本文の見た目はブログ記事と同じ prose-microcms を使う
 */
export function DocumentPage({ children, title, sub, label }: DocumentPageProps) {
  return (
    <Section>
      <Container size="sm">
        <SectionTitle as="h1" sub={sub}>
          {title}
        </SectionTitle>

        <div className="rpg-box p-6 sm:p-8">
          <span className="rpg-label">{label}</span>
          <div className="prose-microcms pt-2">{children}</div>
        </div>
      </Container>
    </Section>
  );
}
