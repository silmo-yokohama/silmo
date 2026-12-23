// 仕様: SCR-readme, SCR-skills, SCR-learning, SCR-terminal
// 設計: DAT-profile
import { MAX_LEVEL, type Profile, SKILL_CATEGORIES } from "@/domain/profile";
import { toYearMonth } from "@/domain/year-month";

import {
  choice,
  day,
  integer,
  mustHave,
  oneOf,
  rows,
  text,
  webUrl,
} from "./fields";
import { readObject } from "./microcms";

const FIELDS = [
  "handle",
  "title",
  "bio",
  "aside",
  "hobbies",
  "full_name",
  "location",
  "links",
  "freelance_since",
  "motd",
  "skills",
  "learning",
] as const;

/** プロフィール、スキル、学習の記録を読む */
export async function getProfile(): Promise<Profile> {
  const content = await readObject("profile", FIELDS);
  const must = mustHave("profile");
  const thisYear = Number(toYearMonth(new Date()).slice(0, 4));
  return {
    handle: must("handle", text(content["handle"])),
    fullName: must("full_name", text(content["full_name"])),
    title: must("title", text(content["title"])),
    bio: must("bio", text(content["bio"])),
    aside: text(content["aside"]),
    location: must("location", text(content["location"])),
    links: must("links", rows(content["links"])).map((link) => ({
      label: must("links の label", text(link["label"])),
      url: must("links の url", webUrl(link["url"])),
    })),
    freelanceSince: must(
      "freelance_since",
      // 打ち間違えた先の年を通すと、年数が負になる
      integer(content["freelance_since"], 1900, thisYear),
    ),
    motd: must("motd", rows(content["motd"])).map((row) =>
      must("motd の text", text(row["text"])),
    ),
    hobbies: rows(content["hobbies"]).map((hobby) => ({
      name: must("hobbies の name", text(hobby["name"])),
      icon: `/images/${must("hobbies の icon", text(hobby["icon"]))}`,
      note: must("hobbies の note", text(hobby["note"])),
    })),
    skills: must("skills", rows(content["skills"])).map((skill) => ({
      name: must("skills の name", text(skill["name"])),
      category: must(
        "skills の category",
        oneOf(SKILL_CATEGORIES, choice(skill["category"])),
      ),
      level: must("skills の level", integer(skill["level"], 1, MAX_LEVEL)),
      comment: text(skill["comment"]),
    })),
    learning: rows(content["learning"]).map((item) => ({
      date: must("learning の date", day(item["date"])),
      topic: must("learning の topic", text(item["topic"])),
      kind: must("learning の kind", text(item["kind"])),
      note: text(item["note"]),
      link: webUrl(item["link"]),
    })),
  };
}
