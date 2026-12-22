// 仕様: OVW-quality, SCR-work
import { getWorks } from '@/data/works';
import { workCard } from '@/domain/share';

import { shareImage } from '../../../share-image';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return (await getWorks()).map(({ id }) => ({ id }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const work = (await getWorks()).find((item) => item.id === id);
  return work ? shareImage(workCard(work)) : new Response('Not Found', { status: 404 });
}
