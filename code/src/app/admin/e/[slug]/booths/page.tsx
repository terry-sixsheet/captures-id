/** /admin/e/[slug]/booths — old link; lands on the media gallery (Booth sessions and Coupon check were removed on 13 Nov 2026, Krit). */
import { redirect } from 'next/navigation';

export default async function Booths({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/admin/e/${slug}/reports/media`);
}
