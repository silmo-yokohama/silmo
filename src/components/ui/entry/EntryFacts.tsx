// 仕様: 全体
import type { ReactNode } from "react";

type SectionProps = { title: string; children: ReactNode };

/** 右の欄の、1つのまとまり */
export function EntrySection({ title, children }: SectionProps) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

type Fact = {
  label: string;
  value: string | undefined;
  /** ID や年月のように、英数字の字形で出すか */
  code?: boolean;
};

/** 名前と値の並びを、見出しの付いた表にする。値のない行は出さず、1行もなければ見出しも出さない */
export function EntryFacts(props: { title: string; facts: readonly Fact[] }) {
  const facts = props.facts.filter(({ value }) => value);
  if (facts.length === 0) return null;
  return (
    <EntrySection title={props.title}>
      <dl className="entry-facts">
        {facts.map(({ label, value, code = false }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd data-code={code}>{value}</dd>
          </div>
        ))}
      </dl>
    </EntrySection>
  );
}
