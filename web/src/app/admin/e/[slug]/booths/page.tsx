/** /admin/e/[slug]/booths — Booths & Media opens on Capture sessions (B5). The device registry / assignment screens were removed on 28 Oct 2026 (no device table yet). */
import { redirect } from 'next/navigation';

export default async function Booths({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/admin/e/${slug}/booths/sessions`);
}
