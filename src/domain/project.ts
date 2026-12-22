// 仕様: SCR-projects, SCR-project
import type { Origin } from './work';
import type { Period } from './year-month';

export type ProjectStatus = 'active' | 'paused' | 'archived';

/** 個人開発1件。項目の意味は DAT-sandboxes */
export type Project = {
  id: string;
  origin: Origin;
  name: string;
  status?: ProjectStatus;
  period?: Period;
  summary?: string;
  stack: string[];
  links: { repo?: string; site?: string };
  why?: string;
  purpose?: string;
};
