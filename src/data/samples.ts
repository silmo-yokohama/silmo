// 設計: DAT-careers, DAT-sandboxes, DAT-profile, ARC-services
import type { Content } from "./fields";

/**
 * 架空の見本。microCMS から届く形のまま置き、本物と同じ道を通して画面まで出す。
 * 実在の人、仕事、会社ではない。項目が全部あるものと、任意の項目が1つもないものを混ぜる
 * 業務経歴と個人開発の `summary` は、本物と同じく、samples.test.ts の `SUMMARY_LENGTH` より長くする。短いと、一覧であとから出るターミナルの行がいちばん大きい中身になり、速さの計測が本物とずれる
 */
export const SAMPLES: {
  careers: readonly Content[];
  sandboxes: readonly Content[];
  profile: Content;
} = {
  careers: [
    {
      id: "ec-renewal",
      start: "2024-04-01T00:00:00.000Z",
      end: "2025-03-01T00:00:00.000Z",
      title: "大規模ECサイトのフロント刷新",
      client: "見本商事",
      industry: ["EC"],
      contract: ["常駐"],
      role: "フロントエンドリード",
      phases: ["基本設計", "詳細設計", "実装", "テスト"],
      team_size: "8名",
      stack: {
        fieldId: "stack",
        frontend: ["Next.js", "TypeScript"],
        backend: ["Go"],
        infra: ["AWS"],
        tools: [],
      },
      summary:
        "古くなった買い物の画面を作り直して、表示を速くし、途中で離れる人を減らした",
      story: {
        fieldId: "story",
        problem: "表示が遅く、途中で離れる人が多かった",
        action: "画像の配信とデータの取り方を見直した",
        result: "表示がだいたい4割速くなった",
      },
      aside: "金曜の本番リリースは二度としない",
    },
    {
      id: "booking-api",
      // 前からある項目は時刻付きのことがある。日本の2025年4月1日
      start: "2025-03-31T15:00:00.000Z",
      title: "予約サービスのAPI開発",
      client: "",
      industry: [],
      contract: ["受託"],
      role: "バックエンド",
      phases: [],
      stack: { fieldId: "stack", backend: ["Go"] },
      summary:
        "人気の枠が開いて混み合う時間でも、予約の受け付けが止まらない作りに変えた",
      story: {
        fieldId: "story",
        problem: "人気の枠が開くと、受け付けが止まっていた",
        action: "受け付けと確定を分けて、順番に処理した",
      },
    },
    {
      id: "help-desk",
      start: "2022-09-01T00:00:00.000Z",
      end: "2023-08-01T00:00:00.000Z",
      title: "社内の道具の相談係",
      role: "相談係",
      stack: { fieldId: "stack", tools: ["Google Apps Script"] },
      summary:
        "部署ごとに手で写していた表を、毎朝自動でそろうようにして、写し間違いをなくした",
      story: null,
    },
  ],
  sandboxes: [
    {
      id: "app",
      name: "アプリ",
      status: ["active"],
      start: "2026-01-01T00:00:00.000Z",
      summary:
        "買い物の一覧を家族で分け合うWebアプリ。買ったものは、その場で全員の一覧から消える",
      stack: ["Next.js", "Go"],
      links: {
        fieldId: "links",
        repo: "https://example.com/a",
        site: "https://example.com/",
      },
      why: "紙のメモをなくすため",
      purpose: ["学習"],
    },
    {
      id: "timer",
      name: "タイマー",
      status: ["paused"],
      start: "2025-06-01T00:00:00.000Z",
      summary:
        "作業と休憩の区切りを音で知らせるタイマー。長さは自分で決められ、記録も残る",
      stack: ["TypeScript"],
      links: null,
      purpose: ["技術検証"],
    },
  ],
  profile: {
    handle: "handle",
    title: "エンジニア",
    bio: "見本の紹介文です。\nここには、どんな仕事をしているかを書きます。",
    aside: "見本の一言です。",
    hobbies: [
      {
        fieldId: "hobby_item",
        name: "ゲーム",
        icon: "hobbies/game.png",
        note: "休みの日に少しだけ",
      },
    ],
    full_name: "見本 太郎",
    location: "横浜",
    links: [
      {
        fieldId: "link_item",
        label: "GitHub",
        url: "https://example.com/github",
      },
    ],
    freelance_since: 2020,
    motd: [
      { fieldId: "motd_item", text: "見本のひとことです。" },
      { fieldId: "motd_item", text: "見本のひとことの2つ目です。" },
    ],
    skills: [
      {
        fieldId: "skill_item",
        name: "Go",
        category: ["backend"],
        level: 2,
      },
      {
        fieldId: "skill_item",
        name: "Next.js",
        category: ["frontend"],
        level: 5,
        comment: "好き",
      },
      {
        fieldId: "skill_item",
        name: "AWS",
        category: ["tools"],
        level: 3,
      },
    ],
    learning: [
      {
        fieldId: "learning_item",
        date: "2026-02-01T00:00:00.000Z",
        topic: "新しい本",
        kind: "本",
        note: "1章だけ読んだ",
        link: "https://example.com/",
      },
      {
        fieldId: "learning_item",
        date: "2026-01-01T00:00:00.000Z",
        topic: "古い勉強会",
        kind: "勉強会",
      },
    ],
  },
};
