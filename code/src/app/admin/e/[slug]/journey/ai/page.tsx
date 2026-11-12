/** J5 05 AI setup was merged into J4 04 Capture on 2 Nov 2026 (Krit: AI is part of the Captures booth) — old links land there. */
import { redirect } from 'next/navigation';

export default async function Moved({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/admin/e/${slug}/journey/capture`);
}
