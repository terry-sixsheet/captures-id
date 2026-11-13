/** Old address of quick join (H5). Joining is the event's registration now, for signed-in members too: /e/<slug>/register (13 Nov 2026). */
import { redirect } from 'next/navigation';

export default async function OldQuickJoin({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/e/${slug}/register`);
}
