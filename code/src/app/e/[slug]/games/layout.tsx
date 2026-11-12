/** Phase 2 (05 Game): in the MVP this page is not there and lands on the pass. See src/lib/phase.ts. */
import type { ReactNode } from 'react';
import { phase2Only } from '@/server/phase';

export const dynamic = 'force-dynamic';

export default async function Phase2({ children, params }: { children: ReactNode; params: Promise<{ slug: string }> }) {
  phase2Only(`/e/${(await params).slug}/pass`);
  return children;
}
