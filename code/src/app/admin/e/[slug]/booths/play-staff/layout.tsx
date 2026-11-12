/** Phase 2 (Play Booth staff phone): in the MVP this page is not there and lands on the event overview. See src/lib/phase.ts. */
import type { ReactNode } from 'react';
import { phase2Only } from '@/server/phase';

export const dynamic = 'force-dynamic';

export default async function Phase2({ children, params }: { children: ReactNode; params: Promise<{ slug: string }> }) {
  phase2Only(`/admin/e/${(await params).slug}`);
  return children;
}
