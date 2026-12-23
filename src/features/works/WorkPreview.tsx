// 仕様: SCR-work
import { ChipTable } from "@/components/ui/ChipTable";
import { EntryHead } from "@/components/ui/entry/EntryHead";
import { workEyecatch } from "@/domain/eyecatch";
import { STACK_KINDS, STORY_PARTS, type Work } from "@/domain/work";
import { formatPeriod } from "@/domain/year-month";

const STORY_LABELS = {
  problem: "困りごと",
  action: "したこと",
  result: "結果",
};

/** 業務経歴1件のプレビュー。中身のない項目は、見出しごと出さない */
export function WorkPreview({ work }: { work: Work }) {
  const facts = [
    { label: "業種", value: work.industry },
    { label: "契約", value: work.contract },
    { label: "人数", value: work.teamSize },
    { label: "工程", value: work.phases.join("、") },
  ].filter(({ value }) => value);
  const story = STORY_PARTS.filter((part) => work.story[part]);
  return (
    <>
      <EntryHead
        image={workEyecatch(work.id)}
        meta={formatPeriod(work.period)}
        title={work.title}
      >
        {work.client && <p className="entry-sub">{work.client}</p>}
        <p className="entry-sub">{work.role}</p>
        <p>{work.summary}</p>
      </EntryHead>
      {facts.length > 0 && (
        <div className="work-facts">
          <dl>
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {story.length > 0 && (
        <div className="work-story">
          {story.map((part) => (
            <section key={part} data-part={part}>
              <h2>{STORY_LABELS[part]}</h2>
              <p>{work.story[part]}</p>
            </section>
          ))}
        </div>
      )}
      <h2>使った技術</h2>
      <ChipTable
        rows={STACK_KINDS.map((kind) => ({
          label: kind,
          names: work.stack[kind],
        }))}
      />
      {work.aside && (
        <blockquote>
          <p>{work.aside}</p>
        </blockquote>
      )}
    </>
  );
}
