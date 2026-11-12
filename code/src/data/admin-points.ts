import { ae } from '@/components/admin/ui';

/** Sub-tabs of the Points & coupons area (W1–W3). */
export const POINT_TABS: [string, string][] = [
  ['Point rules', ae('/points')], ['Coupons', ae('/points/coupons')], // the code check is an event-day job: sidebar → Event day → Coupon check
];
