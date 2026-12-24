// 仕様: SCR-project, SCR-extensions
import { Chips } from "@/components/ui/Chips";
import { EntryFacts, EntrySection } from "@/components/ui/entry/EntryFacts";
import { EntryHead } from "@/components/ui/entry/EntryHead";
import { EntryIcon } from "@/components/ui/entry/EntryIcon";
import { EntryImage } from "@/components/ui/entry/EntryImage";
import { Icon } from "@/components/ui/Icon";
import { TextLink } from "@/components/ui/TextLink";
import { DOTS, projectEyecatch, projectIcon } from "@/domain/eyecatch";
import {
  formatProjectPeriod,
  type Project,
  STATUS_LABELS,
} from "@/domain/project";

/** 画面に出すリンク。サイトを先に置く */
const linksOf = ({ links: { site, repo } }: Project) => [
  ...(site ? [{ name: "サイト", url: site, primary: true }] : []),
  ...(repo ? [{ name: "リポジトリ", url: repo, primary: false }] : []),
];

type HeadProps = {
  project: Project;
  /** 持ち主のハンドル */
  handle: string;
};

/** 個人開発1件の、題のまとまり */
export function ProjectHead({ project, handle }: HeadProps) {
  const links = linksOf(project);
  return (
    <EntryHead
      icon={<EntryIcon {...projectIcon(project.id)} picture={DOTS} />}
      title={project.name}
      marks={[handle, STATUS_LABELS[project.status], project.purpose]}
      summary={project.summary}
      actions={
        links.length > 0 && (
          <p className="entry-actions">
            {links.map(({ name, url, primary }) => (
              <TextLink
                key={name}
                href={url}
                {...(primary && { className: "entry-primary" })}
              >
                {name}を開く
              </TextLink>
            ))}
          </p>
        )
      }
    />
  );
}

type BodyProps = {
  project: Project;
  /** 絵を、近づくのを待たずに読むか */
  eager: boolean;
};

/** 個人開発1件の本文 */
export function ProjectBody({ project, eager }: BodyProps) {
  return (
    <>
      <EntryImage {...projectEyecatch(project.id)} eager={eager} />
      {project.why && (
        <section>
          <h2>作ったわけ</h2>
          <p>{project.why}</p>
        </section>
      )}
    </>
  );
}

/** 個人開発1件の、右の欄。中身のない項目は、見出しごと出さない */
export function ProjectSide({ project }: { project: Project }) {
  const { id, status, purpose, stack } = project;
  const links = linksOf(project);
  return (
    <>
      <EntryFacts
        title="期間と目的"
        facts={[
          { label: "識別子", value: id, code: true },
          { label: "期間", value: formatProjectPeriod(project), code: true },
          { label: "状態", value: STATUS_LABELS[status] },
          { label: "目的", value: purpose },
        ]}
      />
      {stack.length > 0 && (
        <EntrySection title="使った技術">
          <Chips names={stack} />
        </EntrySection>
      )}
      {links.length > 0 && (
        <EntrySection title="リソース">
          <ul className="entry-links">
            {links.map(({ name, url }) => (
              <li key={name}>
                <Icon name="link" size={14} />
                <TextLink href={url}>{name}</TextLink>
              </li>
            ))}
          </ul>
        </EntrySection>
      )}
    </>
  );
}
