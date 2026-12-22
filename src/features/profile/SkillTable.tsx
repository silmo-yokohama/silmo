// 仕様: SCR-skills
import { groupByCategory, type SkillRow } from '@/domain/documents';
import { formatLastUsed, formatYears } from '@/domain/experience';

const MAX_LEVEL = 5;

export const CATEGORY_LABELS: Record<string, string> = {
  frontend: 'フロントエンド',
  backend: 'バックエンド',
  infra: 'インフラ',
  ai: 'AI',
  tools: 'ツール',
};

export function SkillTable({ rows }: { rows: SkillRow[] }) {
  return (
    <>
      <h1>skills</h1>
      <p>経験年数と最後に使った時期は、業務経歴の期間から数えています。</p>
      {groupByCategory(rows).map(([category, skills]) => (
        <section key={category}>
          <h2>{CATEGORY_LABELS[category] ?? category}</h2>
          <table className="skill-table">
            <thead>
              <tr>
                <th scope="col">名前</th>
                <th scope="col">段階</th>
                <th scope="col">経験</th>
                <th scope="col">最後に使った</th>
              </tr>
            </thead>
            <tbody>
              {skills.map((skill) => (
                <tr key={skill.name}>
                  <th scope="row">
                    {skill.name}
                    {skill.comment && <span className="skill-comment">{skill.comment}</span>}
                  </th>
                  <td>
                    <span className="sr-only">{`${MAX_LEVEL}段階の${skill.level}`}</span>
                    <span aria-hidden="true" className="skill-level">
                      {'●'.repeat(skill.level)}
                      <span>{'●'.repeat(MAX_LEVEL - skill.level)}</span>
                    </span>
                  </td>
                  <td>{skill.months > 0 ? formatYears(skill.months) : '-'}</td>
                  <td>{formatLastUsed(skill.lastUsed)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </>
  );
}
