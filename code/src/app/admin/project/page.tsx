/** /admin/project — the internal project overview (plan, market analysis, demo reset): CAPTURES staff only (QA, 20 Nov 2026 — event teams were able to open it). */
import Link from 'next/link';
import { currentStaff, isCaptures } from '@/server/staff';
import { ProjectOverview } from './ProjectOverview';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const staff = await currentStaff();
  if (staff && isCaptures(staff)) return <ProjectOverview />;
  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, fontFamily: 'inherit', background: '#F5F4EF', color: '#231F20' }}>
      <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>CAPTURES staff only</h1>
      <p style={{ margin: 0, color: '#5A5654', fontSize: 15 }}>The project overview is for the CAPTURES team.</p>
      <Link href="/admin/events" style={{ color: '#231F20', fontWeight: 500 }}>Back to your events</Link>
    </main>
  );
}
