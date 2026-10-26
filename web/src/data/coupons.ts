/**
 * Coupons per event — one list per event, set up by the event team in W2 and shown to guests in C1–C3.
 * No database yet: an edited list is kept in the demo store (browser), keyed `coupons:<slug>`; an event that was never
 * edited shows its sample list (only Nike Move Bangkok has one). Points and coupons never cross events.
 */
import { COUPONS } from '@/data/sample';
import { COUPON_EXTRA } from '@/data/stage-screens';
import { useDemo, type DemoState, type Redemption } from '@/lib/demo';

export type Coupon = {
  id: string; th: string; en: string; whereTh: string; whereEn: string;
  cost: number; stock: number; left: number; perPerson: number; on: boolean; icon: string; prefix: string;
};

const STOCK: Record<string, number> = { c20: 500, tote: 400, drink: 800, tee: 100 };

export const SAMPLE_COUPONS: Record<string, Coupon[]> = {
  'nike-move-bkk': COUPONS.map((c) => ({ ...c, stock: STOCK[c.id] ?? c.left, perPerson: COUPON_EXTRA[c.id]?.perPerson ?? 1, on: true })),
};

const key = (slug: string) => `coupons:${slug}`;

/** This event's coupons (all of them, on or off). */
export const couponsOf = (d: DemoState, slug: string): Coupon[] => (d.extra[key(slug)] as Coupon[] | undefined) ?? SAMPLE_COUPONS[slug] ?? [];

/** Redemptions made at this event (older demo data has no slug: those belong to Nike Move Bangkok). */
export const redemptionsOf = (d: DemoState, slug: string): Redemption[] => d.redemptions.filter((r) => (r.slug ?? 'nike-move-bkk') === slug);

/** Points spent on coupons at this event. */
export const spentAt = (d: DemoState, slug: string) => {
  const list = couponsOf(d, slug);
  return redemptionsOf(d, slug).reduce((s, r) => s + (r.cost ?? list.find((c) => c.id === r.couponId)?.cost ?? 0), 0);
};

/** Short code prefix from a coupon name, e.g. "Free drink" → "FREE". */
export const prefixFrom = (name: string) => (name.replace(/[^A-Za-z0-9]/g, '').slice(0, 5).toUpperCase() || 'CPN') + '-';

export function useCoupons(slug: string) {
  const { demo, update } = useDemo();
  const coupons = couponsOf(demo, slug);
  const save = (next: Coupon[]) => update((d) => ({ extra: { ...d.extra, [key(slug)]: next } }));
  return { coupons, save, find: (id: string | null | undefined) => coupons.find((c) => c.id === id) };
}
