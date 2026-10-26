'use client';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

/**
 * The guest's clicks, kept in the browser instead of a database (26 Oct 2026: local clickable app, no database yet).
 * Shaped like docs/data-model.md so a real API can replace it: a Member (common profile), per-event participation,
 * points ledger, coupon redemptions. "Reset demo" on the home page puts it back to the sample story (Best at Nike Move Bangkok).
 */
/** slug, name and cost are copied at redemption so a code stays readable if the coupon is later changed or removed. */
export type Redemption = { couponId: string; code: string; at: string; used: boolean; slug?: string; th?: string; en?: string; cost?: number };
export type PointEntry = { icon: string; what: string; whatEn: string; at: string; points: number };

export type DemoState = {
  signedIn: boolean;
  member: { nickname: string; phone: string; email: string; birthYear: string; gender: 'หญิง' | 'ชาย' | 'ไม่ระบุ' };
  /** events this member joined, by slug */
  joined: Record<string, { passNo: string; joinedAt: string; shareWithBrand: boolean; marketing: boolean }>;
  /** 04 Capture tracker step 1–5 */
  captureStep: number;
  liveGallery: { photo: number | null; consent: boolean; sent: boolean };
  points: Record<string, number>;
  history: PointEntry[];
  redemptions: Redemption[];
  playDone: boolean;
  quizAnswers: Record<number, string>;
  aiDone: boolean;
  games: Record<string, string>;
  claimStep: number;
  /** anything else a screen wants to remember */
  extra: Record<string, unknown>;
};

export const DEMO_START: DemoState = {
  signedIn: true,
  member: { nickname: 'Best', phone: '081-234-4821', email: 'best.k@example.com', birthYear: '2541', gender: 'ไม่ระบุ' },
  joined: {
    'nike-move-bkk': { passNo: '#NMV-03842', joinedAt: '24 ต.ค. 2569', shareWithBrand: true, marketing: true },
    'kinetic-night-run': { passNo: '#KNR-01177', joinedAt: '17 ต.ค. 2569', shareWithBrand: true, marketing: false },
  },
  captureStep: 1,
  liveGallery: { photo: null, consent: false, sent: false },
  points: { 'nike-move-bkk': 70 },
  history: [
    { icon: 'spark', what: 'ตู้ CAPTURES · B-04 · ถ่ายรอบที่ 2', whatEn: 'CAPTURES booth · B-04 · 2nd session', at: '14:50', points: 20 },
    { icon: 'game', what: '07 Game · 3 เกม', whatEn: '07 Game · 3 games', at: '14:34', points: 15 },
    { icon: 'spark', what: 'ตู้ CAPTURES · B-04 · ถ่ายรอบแรก', whatEn: 'CAPTURES booth · B-04 · 1st session', at: '14:15', points: 20 },
    { icon: 'bolt', what: '03 Play · ผลจากบูธ', whatEn: '03 Play · booth result', at: '14:09', points: 15 },
  ],
  redemptions: [],
  playDone: true,
  quizAnswers: {},
  aiDone: true,
  games: { tap: '8,420', reaction: '241 ms' },
  claimStep: 1,
  extra: {},
};

/** A brand-new guest: signed out, no events joined, no points — to click the whole journey from the start. */
export const DEMO_FRESH: DemoState = {
  ...DEMO_START, signedIn: false, member: { nickname: '', phone: '', email: '', birthYear: '', gender: 'ไม่ระบุ' },
  joined: {}, points: {}, history: [], playDone: false, aiDone: false, games: {},
};

const KEY = 'captures-id-demo-v1';
type Ctx = { demo: DemoState; update: (patch: Partial<DemoState> | ((d: DemoState) => Partial<DemoState>)) => void; reset: (fresh?: boolean) => void };
const DemoContext = createContext<Ctx>({ demo: DEMO_START, update: () => {}, reset: () => {} });

export function DemoProvider({ children }: { children: ReactNode }) {
  const [demo, setDemo] = useState<DemoState>(DEMO_START);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setDemo({ ...DEMO_START, ...JSON.parse(raw) });
    } catch {}
  }, []);
  const save = (d: DemoState) => { try { window.localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
  const update = useCallback((patch: Partial<DemoState> | ((d: DemoState) => Partial<DemoState>)) => {
    setDemo((d) => { const next = { ...d, ...(typeof patch === 'function' ? patch(d) : patch) }; save(next); return next; });
  }, []);
  const reset = useCallback((fresh?: boolean) => { const d = fresh ? DEMO_FRESH : DEMO_START; setDemo(d); save(d); }, []);
  return <DemoContext.Provider value={{ demo, update, reset }}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  return useContext(DemoContext);
}
