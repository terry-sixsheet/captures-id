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

/** Event looks to start from (E2 create, Event settings → Link & look). Colours stay editable one by one. */
export const LOOKS: { key: string; name: string; look: import('@/lib/actions').EventCreate['look'] }[] = [
  { key: 'volt', name: 'Black · Volt', look: { bg: '#111111', fg: '#FFFFFF', accent: '#CEFF00', mark: 'word', cover: '/covers/nike-move-bkk.svg' } },
  { key: 'night', name: 'Night blue · orange', look: { bg: '#1F2A44', fg: '#FFFFFF', accent: '#FF8A4C', mark: 'word', cover: '/covers/kinetic-night-run.svg' } },
  { key: 'forest', name: 'Forest · sand', look: { bg: '#2E3B2A', fg: '#F2EAD3', accent: '#E8D9B5', mark: 'word', cover: '/covers/trailhead-2026.svg' } },
];
export const COVERS: [string, string][] = [['/covers/nike-move-bkk.svg', 'Track lines'], ['/covers/kinetic-night-run.svg', 'Night city'], ['/covers/trailhead-2026.svg', 'Mountains']];
