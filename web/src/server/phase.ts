/** Is phase 2 on for the whole platform (web/.env `PHASE2=on`)? Off = the MVP. See src/lib/phase.ts. */
import { redirect } from 'next/navigation';

export const phase2On = () => process.env.PHASE2 === 'on';

/** For a phase 2 page's layout: in the MVP the page is not there, so it lands on `to`. */
export function phase2Only(to: string) {
  if (!phase2On()) redirect(to);
}
