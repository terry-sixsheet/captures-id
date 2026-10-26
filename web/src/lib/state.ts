/** The guest's state as every page sees it — plain data, shared by the client store (demo.tsx) and the server (server/state.ts).
 * Kept out of the 'use client' file on purpose: the server cannot import values from a client module. */
export type Redemption = { couponId: string; code: string; at: string; used: boolean; slug: string; th: string; en: string; cost: number };
export type PointEntry = { icon: string; what: string; whatEn: string; at: string; points: number; slug: string };
export type Coupon = {
  id: string; th: string; en: string; whereTh: string; whereEn: string;
  cost: number; stock: number; left: number; perPerson: number; on: boolean; icon: string; prefix: string;
};
export type Gender = 'หญิง' | 'ชาย' | 'ไม่ระบุ';
/** W1 earn rule as the guest sees it: stage 03 / 04 / 07, points, once | per_session | per_game, cap (sessions or points). */
export type PointRule = { stage: string; points: number; limitKind: string; cap: number | null };

export type DemoState = {
  signedIn: boolean;
  member: { nickname: string; phone: string; email: string; birthYear: string; gender: Gender; memberCode: string };
  /** events this member joined, by slug */
  joined: Record<string, { passNo: string; joinedAt: string; shareWithBrand: boolean; marketing: boolean; passToken: string }>;
  /** 04 Capture: 1 = nothing yet, 5 = photos ready (a booth session finished) */
  captureStep: number;
  liveGallery: { photo: number | null; consent: boolean; sent: boolean; onScreen: boolean };
  /** points balance per event slug (earned − spent on coupons) */
  points: Record<string, number>;
  history: PointEntry[];
  redemptions: Redemption[];
  playDone: boolean;
  quizAnswers: Record<number, string>;
  aiDone: boolean;
  /** best result per game, as shown ("9,800", "241 ms", "0:21") */
  games: Record<string, string>;
  claimStep: number;
  /** coupons per event slug (what W2 set up; what C1 shows) */
  coupons: Record<string, Coupon[]>;
  /** earn rules per event slug (what W1 set up; what C1 "how to earn" and P6 show) */
  pointRules: Record<string, PointRule[]>;
  /** per-event choices and small results: reg:<slug>, frame:<slug>, playGame, playResult, aiSource, gameMeta, line:<slug>, idLiveGallery, idTrailheadAnswers, idClaimDone, boothSessions:<slug>, profileDone:<slug>, leaderboards:<slug> */
  extra: Record<string, unknown>;
};

export const EMPTY: DemoState = {
  signedIn: false,
  member: { nickname: '', phone: '', email: '', birthYear: '', gender: 'ไม่ระบุ', memberCode: '' },
  joined: {}, captureStep: 1, liveGallery: { photo: null, consent: false, sent: false, onScreen: false },
  points: {}, history: [], redemptions: [], playDone: false, quizAnswers: {}, aiDone: false, games: {}, claimStep: 1, coupons: {}, pointRules: {}, extra: {},
};
