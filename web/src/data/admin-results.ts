import { ae } from '@/components/admin/ui';

/** Reports area (D1–D3) sub-tabs. Every number on these screens comes from the database (/api/admin/reports, /media, /export). */
export const REPORT_TABS = (slug?: string): [string, string][] => [
  ['Dashboard', ae('/reports', slug)], ['Media gallery', ae('/reports/media', slug)], ['Export center', ae('/reports/export', slug)],
];
