// 設計: DAT-careers, DAT-sandboxes
import type { Project } from '@/domain/project';
import type { StackKind, Work } from '@/domain/work';
import { toYearMonth } from '@/domain/year-month';

/**
 * microCMS の今の項目を、画面で使う形に直す。
 * 新しい項目（DAT-careers）がそろったら、このファイルは新しい項目の読み方に置き換える
 */

/** careers から読む項目。`companyName` は掲載の許可が分からないので、そもそも読まない */
export const CAREER_FIELDS =
  'id,title,description,start,period,role,technologies,teamSize,isProduction';
export type CareerContent = {
  id: string;
  title: string;
  description?: string;
  start: string;
  /** 終わった日。項目の名前は period だが、期間ではない */
  period?: string;
  role?: string;
  technologies?: string;
  teamSize?: string;
  isProduction?: boolean;
};

export const SANDBOX_FIELDS = 'id,title,description,technologies,siteUrl,githubUrl,purpose';
export type SandboxContent = {
  id: string;
  title: string;
  description?: string;
  technologies?: string;
  siteUrl?: string;
  githubUrl?: string;
  purpose?: string[];
};

/** 同じ技術の違う書き方を、スキルの名前にそろえる */
const ALIASES: Record<string, string> = {
  Nuxt3: 'Nuxt',
  Nuxt4: 'Nuxt',
  Vue: 'Vue.js',
  Vue3: 'Vue.js',
};

const KINDS: Record<Exclude<StackKind, 'tools'>, readonly string[]> = {
  frontend: [
    'Angular',
    'jQuery',
    'Liquid',
    'Next.js',
    'Nuxt',
    'React',
    'React Native',
    'shadcn/ui',
    'Tailwind CSS',
    'TypeScript',
    'Vue.js',
  ],
  backend: ['C#', 'C/C++', 'Go', 'Java', 'Laravel', 'Node.js', 'PHP', 'Spring Boot', 'WordPress'],
  infra: ['AWS', 'AWS Lambda', 'ECS', 'Supabase', 'Vercel'],
};

/** カンマ区切りの技術名を、書き方をそろえた一覧にする。そろえて同じになったものは1つにする */
export function splitTechnologies(technologies = ''): string[] {
  const names = technologies
    .split(/[,、]/)
    .map((name) => name.trim())
    .filter(Boolean);
  return [...new Set(names.map((name) => ALIASES[name] ?? name))];
}

function toStack(names: readonly string[]): Work['stack'] {
  const stack: Work['stack'] = {};
  for (const name of names) {
    const kind = (Object.keys(KINDS) as (keyof typeof KINDS)[]).find((key) =>
      KINDS[key].includes(name),
    );
    (stack[kind ?? 'tools'] ??= []).push(name);
  }
  return stack;
}

/** 1行の要約にする長さの上限（文字） */
const SUMMARY_LENGTH = 120;

/** 本文の HTML から、最初の1文を要約として取り出す。「きっかけ」のような見出しは飛ばす */
export function toSummary(html = ''): string | undefined {
  const plain = html
    .replace(/<h([1-6])\b[^>]*>[\s\S]*?<\/h\1>/gi, '\n')
    .replace(/<\/(p|li|div)>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
  const line = plain
    .split('\n')
    .map((value) => value.trim())
    .find(Boolean);
  if (!line) return undefined;
  const sentence = /^.*?。/.exec(line)?.[0] ?? line;
  return sentence.length > SUMMARY_LENGTH ? `${sentence.slice(0, SUMMARY_LENGTH)}…` : sentence;
}

/** 「4名」のように1つに決まる人数だけを使う。幅のある書き方は出さない */
function toTeamSize(value = ''): number | undefined {
  const match = /^\s*(\d+)\s*[名人]\s*$/.exec(value);
  return match ? Number(match[1]) : undefined;
}

/** 開いてよい住所だけを残す。`javascript:` などをリンクにしないため */
function toUrl(value?: string): string | undefined {
  return value && /^https?:\/\//.test(value) ? value : undefined;
}

export function toWork(content: CareerContent): Work {
  return {
    id: content.id,
    origin: 'partial',
    title: content.title,
    period: {
      start: toYearMonth(new Date(content.start)),
      end: content.period ? toYearMonth(new Date(content.period)) : undefined,
    },
    role: content.role ?? '',
    contract: content.isProduction ? '受託' : '常駐',
    teamSize: toTeamSize(content.teamSize),
    stack: toStack(splitTechnologies(content.technologies)),
    summary: toSummary(content.description),
  };
}

export function toProject(content: SandboxContent): Project {
  return {
    id: content.id,
    origin: 'partial',
    name: content.title,
    stack: splitTechnologies(content.technologies),
    links: { repo: toUrl(content.githubUrl), site: toUrl(content.siteUrl) },
    purpose: content.purpose?.[0],
    summary: toSummary(content.description),
  };
}
