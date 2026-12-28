// 仕様: SCR-readme
import Image from "next/image";
import type { ReactNode } from "react";

import { Chips } from "@/components/ui/Chips";
import { TextLink } from "@/components/ui/TextLink";
import type { Release } from "@/domain/changelog";
import {
  README_HINT,
  README_LABELS,
  type readmeContent,
} from "@/domain/documents";
import { FILES, README, toPath } from "@/domain/files";
import { AVATAR, type Profile } from "@/domain/profile";
import { WORKSPACE } from "@/domain/site";

import { CATEGORY_LABELS } from "./category-labels";

type Props = {
  profile: Profile;
  content: ReturnType<typeof readmeContent>;
  releases: readonly Release[];
  /** 新しい業務経歴を並べたもの。1件もなければ渡さない */
  recentWorks: ReactNode;
};

/** 自己紹介のプレビュー。並びは SCR-readme の「出すもの」の順 */
export function ReadmePreview(props: Props) {
  const { profile, content, releases, recentWorks } = props;
  return (
    <>
      <h1>{WORKSPACE}</h1>
      <div className="profile-card">
        <Image
          src={AVATAR}
          alt={`${profile.fullName}の似顔絵`}
          width={128}
          height={128}
          loading="eager"
          className="pixel-image size-[96px] md:size-[128px]"
        />
        <div>
          <p className="profile-name">
            {profile.fullName}
            <span>{profile.handle}</span>
          </p>
          <p className="text-muted">{profile.title}</p>
          <p className="profile-links">
            {profile.links.map(({ label, url }) => (
              <TextLink key={url} href={url}>
                {label}
              </TextLink>
            ))}
            <TextLink href={toPath(FILES.contact)}>
              {README_LABELS.contact}
            </TextLink>
          </p>
        </div>
      </div>
      <p>{profile.bio}</p>
      {profile.aside && <p>{profile.aside}</p>}
      <dl className="profile-facts">
        {content.facts.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {content.skills.length > 0 && (
        <>
          <h2>{README_LABELS.skills}</h2>
          <dl className="skill-names">
            {content.skills.map(({ category, skills }) => (
              <div key={category}>
                <dt>{CATEGORY_LABELS[category]}</dt>
                <dd>
                  <Chips names={skills.map(({ name }) => name)} />
                </dd>
              </div>
            ))}
          </dl>
          <p>
            段階と経験年数は{" "}
            <TextLink href={toPath(FILES.skills)} className="underline">
              {FILES.skills}
            </TextLink>{" "}
            にあります。
          </p>
        </>
      )}

      {recentWorks && (
        <>
          <h2>{README_LABELS.works}</h2>
          {recentWorks}
          <p>
            <TextLink href={toPath(FILES.works)}>
              {README_LABELS.allWorks}
            </TextLink>
          </p>
        </>
      )}

      {profile.hobbies.length > 0 && (
        <>
          <h2>{README_LABELS.hobbies}</h2>
          <ul className="hobby-list">
            {profile.hobbies.map(({ name, icon, note }) => (
              <li key={name}>
                <Image
                  src={icon}
                  alt=""
                  width={48}
                  height={48}
                  className="pixel-image"
                />
                <div>
                  <strong>{name}</strong>
                  <p>{note}</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>{README_LABELS.guide}</h2>
      <ul className="guide-list">
        {content.guide.map(({ file, note }) => (
          <li key={file}>
            <TextLink href={toPath(file)}>
              {file.replace(`/${README}`, "")}
            </TextLink>
            : {note}
          </li>
        ))}
      </ul>
      <p>{README_HINT}</p>

      <h2>{README_LABELS.changelog}</h2>
      <dl className="release-list">
        {releases.map(({ version, date, changes }) => (
          <div key={version}>
            <dt>
              v{version}
              <span>{date}</span>
            </dt>
            <dd>
              <ul>
                {changes.map(({ kind, summary }) => (
                  <li key={summary}>
                    <span className="change-kind">{kind}</span>
                    <span>{summary}</span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
