/** J7 08 Profile setup (nothing to set — always on) was merged into Journey on 29 Oct 2026 (admin UX review) — old links land there. */
import { redirect } from 'next/navigation';

export default async function Moved({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/admin/e/${slug}/journey`);
}
