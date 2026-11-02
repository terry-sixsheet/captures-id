/** J1 Journey was removed on 2 Nov 2026 (the menu follows the event's big parts): the stage switches live on Play setup and Game setup, the counts on Overview — old links land there. */
import { redirect } from 'next/navigation';

export default async function Moved({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/admin/e/${slug}`);
}
