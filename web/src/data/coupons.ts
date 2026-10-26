/**
 * Coupons per event — set up by the event team in W2, shown to guests in C1–C3. The list comes with the state from the
 * database (`demo.coupons[slug]`); saving goes through the `admin.coupons.save` action. Points and coupons never cross events.
 */
import { useDemo, type Coupon, type DemoState, type Redemption } from '@/lib/demo';

export type { Coupon };

/** This event's coupons (all of them, on or off). */
export const couponsOf = (d: DemoState, slug: string): Coupon[] => d.coupons[slug] ?? [];

/** Redemptions made at this event. */
export const redemptionsOf = (d: DemoState, slug: string): Redemption[] => d.redemptions.filter((r) => r.slug === slug);

/** Points spent on coupons at this event. */
export const spentAt = (d: DemoState, slug: string) => redemptionsOf(d, slug).reduce((s, r) => s + r.cost, 0);

/** Short code prefix from a coupon name, e.g. "Free drink" → "FREE". */
export const prefixFrom = (name: string) => (name.replace(/[^A-Za-z0-9]/g, '').slice(0, 5).toUpperCase() || 'CPN') + '-';

export function useCoupons(slug: string) {
  const { demo, act } = useDemo();
  const coupons = couponsOf(demo, slug);
  const save = (next: Coupon[]) => act({ type: 'admin.coupons.save', slug, coupons: next });
  return { coupons, save, find: (id: string | null | undefined) => coupons.find((c) => c.id === id) };
}
