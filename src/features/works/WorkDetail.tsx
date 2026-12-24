// 仕様: SCR-work, SCR-extensions
import { Chips } from "@/components/ui/Chips";
import { EntryFacts, EntrySection } from "@/components/ui/entry/EntryFacts";
import { EntryHead } from "@/components/ui/entry/EntryHead";
import { EntryIcon } from "@/components/ui/entry/EntryIcon";
import { EntryImage } from "@/components/ui/entry/EntryImage";
import { Icon } from "@/components/ui/Icon";
import { formatLength } from "@/domain/experience";
import { workPublisher } from "@/domain/extensions";
import { DOTS, workEyecatch, workIcon } from "@/domain/eyecatch";
import { stackNames, STORY_PARTS, type Work } from "@/domain/work";
import { formatPeriod, type YearMonth } from "@/domain/year-month";

const STORY_LABELS = {
  problem: "困りごと",
  action: "したこと",
  result: "結果",
};

/** 業務経歴1件の、題のまとまり。`now` は今月 */
export function WorkHead({ work, now }: { work: Work; now: YearMonth }) {
  const length = formatLength(work.period, now);
  return (
    <EntryHead
      icon={<EntryIcon {...workIcon(work.id)} picture={DOTS} />}
      title={work.title}
      marks={[
        workPublisher(work),
        length && (
          <>
            <Icon name="clock" size={14} />
            {length}
          </>
        ),
        work.teamSize && (
          <>
            <Icon name="people" size={15} />
            {work.teamSize}
          </>
        ),
      ]}
      summary={work.summary}
    />
  );
}

type BodyProps = {
  work: Work;
  /** 絵を、近づくのを待たずに読むか */
  eager: boolean;
};

/** 業務経歴1件の本文。中身のない項目は、見出しごと出さない */
export function WorkBody({ work, eager }: BodyProps) {
  return (
    <>
      <EntryImage {...workEyecatch(work.id)} eager={eager} />
      {STORY_PARTS.map(
        (part) =>
          work.story[part] && (
            <section key={part}>
              <h2>{STORY_LABELS[part]}</h2>
              <p>{work.story[part]}</p>
            </section>
          ),
      )}
      {work.aside && (
        <blockquote>
          <p>{work.aside}</p>
        </blockquote>
      )}
    </>
  );
}

/** 業務経歴1件の、右の欄 */
export function WorkSide({ work }: { work: Work }) {
  const names = stackNames(work);
  return (
    <>
      <EntryFacts
        title="期間と契約"
        facts={[
          { label: "識別子", value: work.id, code: true },
          { label: "期間", value: formatPeriod(work.period), code: true },
          { label: "業種", value: work.industry },
          { label: "契約", value: work.contract },
        ]}
      />
      <EntryFacts
        title="担当"
        facts={[
          { label: "役割", value: work.role },
          { label: "工程", value: work.phases.join("、") },
        ]}
      />
      {names.length > 0 && (
        <EntrySection title="使った技術">
          <Chips names={names} />
        </EntrySection>
      )}
    </>
  );
}
