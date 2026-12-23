// 仕様: OVW-quality, SCR-project
import { getProjects } from '@/data/projects';
import { projectCard } from '@/domain/share';

import { shareImage } from '../../../share-image';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return (await getProjects()).map(({ id }) => ({ id }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = (await getProjects()).find((item) => item.id === id);
  return project ? shareImage(projectCard(project)) : new Response('Not Found', { status: 404 });
}
