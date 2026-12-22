// 設計: DAT-careers, DAT-sandboxes, DAT-profile
import type { LearningItem } from '@/domain/profile';
import type { Project } from '@/domain/project';
import type { Work } from '@/domain/work';

/**
 * 架空の見本。実在の仕事、会社、記録ではない。
 * microCMS に新しい項目がそろうまで、全部の項目が入った画面を確かめるために置く
 */
export const SAMPLE_WORK: Work = {
  id: 'sample-ec-renewal',
  origin: 'sample',
  period: { start: '2024-04', end: '2025-03' },
  title: '大規模 EC サイトのフロント刷新',
  industry: 'EC',
  contract: '常駐',
  role: 'フロントエンドリード',
  phases: ['基本設計', '詳細設計', '実装', 'テスト'],
  teamSize: 8,
  stack: { frontend: ['Next.js', 'TypeScript'], backend: ['Go'], infra: ['AWS'] },
  summary: '古い画面を作り直して、表示を速くした',
  story: {
    problem: '表示が遅く、途中で離れる人が多かった',
    action: '画像の配信とデータの取り方を見直した',
    result: '表示がだいたい4割速くなった',
  },
  aside: '金曜の本番リリースは二度としない',
};

export const SAMPLE_PROJECT: Project = {
  id: 'sample-app',
  origin: 'sample',
  name: '見本のアプリ',
  status: 'active',
  period: { start: '2026-01' },
  summary: '毎日の献立を、冷蔵庫の中身から考える',
  stack: ['Next.js', 'Supabase'],
  links: { repo: 'https://example.com/repo', site: 'https://example.com/' },
  why: '毎日「何を作るか」で悩む時間を減らしたかった',
  purpose: 'プロダクト',
};

export const SAMPLE_LEARNING: LearningItem[] = [
  {
    date: '2026-11-20',
    topic: 'サーバーで描く画面の仕組み',
    kind: '本',
    note: '描く場所を分ける考え方が分かった',
    link: 'https://example.com/book',
  },
  {
    date: '2026-09-05',
    topic: 'アクセシビリティの基本',
    kind: '勉強会',
    note: 'キーボードだけで触ると、直すところが見つかる',
  },
];
