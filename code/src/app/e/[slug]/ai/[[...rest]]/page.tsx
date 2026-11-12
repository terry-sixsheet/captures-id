/** T2 05 AI (upload on the phone) was merged into 04 Capture on 2 Nov 2026 (Krit: the booth makes the AI photos) — old links land on the Captures booth tab. */
import { redirect } from 'next/navigation';

export default async function Moved({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/e/${slug}/captures`);
}
