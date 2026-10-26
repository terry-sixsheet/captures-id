/** Shared bits of the admin event screens (E3, R1–R4). All numbers come from the database (/api/admin/*). */
import { ae } from '@/components/admin/ui';

/** The 8 stages: code, name (E3 "stages today" rows). */
export const STAGE_LIST: [string, string][] = [
  ['01', 'Attract'], ['02', 'Register'], ['03', 'Play'], ['04', 'Capture'], ['05', 'AI'], ['06', 'Live Gallery'], ['07', 'Game'], ['08', 'Profile'],
];

/** Registration sub-tabs (R1 · R2 · R3). */
export const regTabs = (slug?: string): [string, string][] => [
  ['Form & runner groups', ae('/registration', slug)], ['Pass', ae('/registration/pass', slug)], ['Participants', ae('/participants', slug)],
];
