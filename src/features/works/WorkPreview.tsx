// 仕様: SCR-work
import { STACK_KINDS, type Work } from '@/domain/work';
import { formatPeriod } from '@/domain/year-month';

const STORY = [
  ['problem', '困りごと'],
  ['action', 'したこと'],
  ['result', '結果'],
] as const;

export function WorkPreview({ work }: { work: Work }) {
  const facts: [string, string | undefined][] = [
    ['期間', formatPeriod(work.period)],
    ['社名', work.client],
    ['業種', work.industry],
    ['契約', work.contract],
    ['役割', work.role],
    ['工程', work.phases?.join('、')],
    ['人数', work.teamSize && `${work.teamSize}名`],
  ].map(([name, value]) => [String(name), value ? String(value) : undefined]);

  return (
    <>
      <h1>{work.title}</h1>
      {work.summary && <p className="lead">{work.summary}</p>}
      <dl className="facts">
        {facts.map(([name, value]) =>
          value ? (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
      <h2>使った技術</h2>
      <dl className="facts">
        {STACK_KINDS.map((kind) =>
          work.stack[kind]?.length ? (
            <div key={kind}>
              <dt className="font-code">{kind}</dt>
              <dd>
                <ul className="chips">
                  {work.stack[kind].map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null,
        )}
      </dl>
      {STORY.map(([key, label]) =>
        work.story?.[key] ? (
          <section key={key}>
            <h2>{label}</h2>
            <p>{work.story[key]}</p>
          </section>
        ) : null,
      )}
      {work.aside && (
        <blockquote>
          <p>{work.aside}</p>
        </blockquote>
      )}
    </>
  );
}
