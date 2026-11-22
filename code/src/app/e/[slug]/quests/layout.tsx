/** Phase 2 (the Quest list with stages 01–06): in the MVP this page is not there and lands on the Missions tab (QA, 20 Nov 2026). See src/lib/phase.ts. */
import type { ReactNode } from 'react';
import { phase2Only } from '@/server/phase';

export const dynamic = 'force-dynamic';

export default async function Phase2({ children, params }: { children: ReactNode; params: Promise<{ slug: string }> }) {
  phase2Only(`/e/${(await params).slug}/missions`);
  return children;
}
