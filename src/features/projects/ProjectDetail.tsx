// 仕様: SCR-project, SCR-extensions
import Image from "next/image";

import { Chips } from "@/components/ui/Chips";
import { EntryFacts, EntrySection } from "@/components/ui/entry/EntryFacts";
import { EntryHead } from "@/components/ui/entry/EntryHead";
import { EntryIcon } from "@/components/ui/entry/EntryIcon";
import { EntryImage } from "@/components/ui/entry/EntryImage";
import { Icon } from "@/components/ui/Icon";
import { Paragraphs } from "@/components/ui/markdown/Markdown";
import { TextLink } from "@/components/ui/TextLink";
import { projectDiagram } from "@/domain/diagram";
import { projectEyecatch, projectIcon } from "@/domain/eyecatch";
import { toHref } from "@/domain/files";
import { projectMechanism } from "@/domain/mechanism";
import {
  formatProjectPeriod,
  type Project,
  STATUS_LABELS,
} from "@/domain/project";
import { projectScreens } from "@/domain/screens";

const REPOSITORY = "リポジトリ";

/** 題の下のボタン。サイトを先に置き、目立たせる */
const actionsOf = ({ links: { site, repo } }: Project) => [
  ...(site ? [{ name: "サイト", url: site, primary: true }] : []),
  ...(repo ? [{ name: REPOSITORY, url: repo, primary: false }] : []),
];

type HeadProps = {
  project: Project;
  /** 持ち主のハンドル */
  handle: string;
};

/** 個人開発1件の、題のまとまり */
export function ProjectHead({ project, handle }: HeadProps) {
  const actions = actionsOf(project);
  return (
    <EntryHead
      icon={<EntryIcon {...projectIcon(project.id)} />}
      title={project.name}
      marks={[handle, STATUS_LABELS[project.status], project.purpose]}
      summary={project.summary}
      actions={
        actions.length > 0 && (
          <p className="project-actions">
            {actions.map(({ name, url, primary }) => (
              <TextLink
                key={name}
                href={url}
                {...(primary && { className: "project-primary" })}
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
  const screens = projectScreens(project.id);
  const steps = projectMechanism(project.id);
  const diagram = projectDiagram(project.id);
  return (
    <>
      <EntryImage {...projectEyecatch(project.id)} eager={eager} />
      {project.why && (
        <section>
          <h2>作ったわけ</h2>
          <Paragraphs source={project.why} toHref={toHref} />
        </section>
      )}
      {screens.length > 0 && (
        <section>
          <h2>画面</h2>
          {/* 狭いときは横に送って見る。キーボードでも送れるように、位置を置けるようにする */}
          <div
            className="project-screens"
            role="group"
            aria-label="画面の画像"
            tabIndex={0}
          >
            {screens.map(({ label, ...image }) => (
              <figure key={image.src}>
                {/* 16rem は、本文がいちばん広いときの1枚の幅（250px ほど。projects.css の .project-screens）を切り上げた値 */}
                <Image {...image} alt="" sizes="16rem" />
                <figcaption>{label}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      {steps.length > 0 && (
        <section>
          <h2>仕組み</h2>
          <ol className="project-steps">
            {steps.map(({ title, text }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {diagram && (
        <section>
          <h2>構成図</h2>
          {/* 狭いときは、字が読める大きさのまま横に送る。押すと、画像だけを開く */}
          <div className="project-diagram">
            <a href={diagram.src} target="_blank" rel="noopener">
              <Image
                {...diagram}
                alt={`${project.name}の構成図。新しいタブで大きく開く`}
                unoptimized
              />
            </a>
          </div>
        </section>
      )}
    </>
  );
}

/** 個人開発1件の、右の欄。中身のない項目は、見出しごと出さない */
export function ProjectSide({ project }: { project: Project }) {
  const { id, status, purpose, stack, links } = project;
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
      {links.repo && (
        <EntrySection title="リソース">
          <p className="project-resource">
            <Icon name="link" size={14} />
            <TextLink href={links.repo}>{REPOSITORY}</TextLink>
          </p>
        </EntrySection>
      )}
    </>
  );
}
