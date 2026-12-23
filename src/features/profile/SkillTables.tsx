// 仕様: SCR-skills
import type { SkillUsage } from "@/domain/experience";
import { MAX_LEVEL, type Skill, type SkillGroup } from "@/domain/profile";

import { CATEGORY_LABELS } from "./category-labels";

const LEVELS = Array.from({ length: MAX_LEVEL }, (_, index) => index + 1);

type Props = { groups: readonly SkillGroup<Skill & SkillUsage>[] };

/** スキルのプレビュー。分類ごとに表を分ける */
export function SkillTables({ groups }: Props) {
  return (
    <>
      <h1>skills</h1>
      <p>経験年数と最後に使った時期は、業務経歴の期間から数えています。</p>
      {groups.map(({ category, skills }) => (
        <section key={category}>
          <h2 id={`skills-${category}`}>{CATEGORY_LABELS[category]}</h2>
          <table className="skill-table" aria-labelledby={`skills-${category}`}>
            <thead>
              <tr>
                <th scope="col">名前</th>
                <th scope="col">段階</th>
                <th scope="col">経験</th>
                <th scope="col">最後に使った</th>
              </tr>
            </thead>
            <tbody>
              {skills.map(({ name, level, comment, experience, lastUsed }) => (
                <tr key={name}>
                  <th scope="row">
                    {name}
                    {comment && (
                      <span className="skill-comment">{comment}</span>
                    )}
                  </th>
                  <td>
                    <span className="sr-only">
                      {MAX_LEVEL}段階の{level}
                    </span>
                    <span aria-hidden="true" className="skill-level">
                      {LEVELS.map((step) => (
                        <span key={step} data-reached={step <= level} />
                      ))}
                    </span>
                  </td>
                  <td>{experience ?? "-"}</td>
                  <td>{lastUsed ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </>
  );
}
