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
/** J1–J7 switches per event (Event.journey). A missing key means everything is on. */
export type QuizQuestion = { q: string; options: { th: string; type: 'Speed' | 'Power' | 'Energy' }[] };
/** 01 Attract — the landing page (P1) headline: `highlight` is the word in `title` drawn with the accent; `sub` / `subEn` the line under it. */
export type AttractText = { title: string; highlight: string; sub: string; subEn: string };
/** Standard (CAPTURES ID) profile fields an event can ask for on top of nickname + phone, which every event gets. */
export type ProfileField = 'email' | 'birthYear' | 'gender';
export type JourneyConfig = {
  stagesOff?: string[]; captureOff?: string[]; frames?: string[]; games?: string[]; playGames?: string[];
  form?: import('@/data/form').FormQuestion[]; profileAsk?: ProfileField[]; quiz?: QuizQuestion[]; attract?: AttractText;
  actions?: import('@/data/actions').GuestAction[]; // Set up → Guest actions (simple links: follow, like, add LINE OA)
  boothEvent?: string; // J4: the event in the CAPTURES booth software this event is linked to (src/data/booth-events.ts — mock until the booth API)
};
/** An event as the guest screens need it (from the Event table). */
export type EventPublic = {
  slug: string; name: string; brand: string; date: string; dateEn: string; place: string; placeEn: string;
  status: 'live' | 'ended' | 'open' | 'draft'; public: boolean; look: { bg: string; fg: string; accent: string; mark: 'nike' | 'word' | 'image'; word?: string; logo?: string; cover: string };
  passName: string;
  shareVer: string; mktVer: string; // consent versions from Event settings
  retention: string; // ISO date the event's guest data is deleted ('' = not set)
};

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
  /** journey switches per event slug (what J1–J7 set up: stages off, frames, games) */
  journey: Record<string, JourneyConfig>;
  /** every event in the database (name, dates, look) — guest pages read the event from here */
  events: EventPublic[];
  /** phase 2 (Play, Game, AI, Live Gallery) is on for the platform — off in the MVP (src/lib/phase.ts) */
  phase2: boolean;
  /** per-event choices and small results: reg:<slug>, frame:<slug>, playGame, playResult, gameMeta, line:<slug>, idLiveGallery, idTrailheadAnswers, idClaimDone, boothSessions:<slug>, profileDone:<slug>, leaderboards:<slug> */
  extra: Record<string, unknown>;
  /** promotions picked for this guest per event slug (only with brand_marketing consent) — "สำหรับคุณ" in the Profile tab */
  promos: Record<string, import('@/data/promotions').GuestPromo[]>;
  /** Play missions per event slug (offline games, Mission tab) with this guest's results */
  missions: Record<string, import('@/data/missions').GuestMission[]>;
};

export const EMPTY: DemoState = {
  signedIn: false,
  member: { nickname: '', phone: '', email: '', birthYear: '', gender: 'ไม่ระบุ', memberCode: '' },
  joined: {}, captureStep: 1, liveGallery: { photo: null, consent: false, sent: false, onScreen: false },
  points: {}, history: [], redemptions: [], playDone: false, quizAnswers: {}, aiDone: false, games: {}, claimStep: 1, coupons: {}, pointRules: {}, journey: {}, events: [], phase2: false, extra: {}, promos: {}, missions: {},
};
