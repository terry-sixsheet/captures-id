/** Old address of an event page (H4). Every event now has one page built from its config: /e/<slug> (13 Nov 2026). */
import { redirect } from 'next/navigation';

export default async function OldEventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/e/${slug}`);
}
