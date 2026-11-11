/** Phase 2 (Game Booth big screen K4): in the MVP this page is not there and lands on the Attract screen. See src/lib/phase.ts. */
import type { ReactNode } from 'react';
import { phase2Only } from '@/server/phase';

export const dynamic = 'force-dynamic';

export default async function Phase2({ children }: { children: ReactNode }) {
  phase2Only('/booth/attract');
  return children;
}
