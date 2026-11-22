/**
 * Everything the app can ask the server to do — one message type per action, shared by the client (lib/demo.tsx → act())
 * and the server (server/actions.ts → run()). Keep this the single list; add a case in both places when you add one.
 */
import type { Answers, FormQuestion } from '@/data/form';
import type { AttractText, QuizQuestion } from './state';
export type RegAnswers = Record<string, unknown>;

export type Action =
  // sign in / account
  | { type: 'auth.request'; phone: string; purpose?: 'sign_in' | 'change_phone' | 'delete' | 'claim' }
  | { type: 'auth.verify'; phone: string; code: string; purpose?: 'sign_in' | 'change_phone' | 'delete' | 'claim' }
  | { type: 'auth.signOut' }
  | { type: 'member.create'; nickname: string; email?: string; birthYear?: string; gender?: string }
  | { type: 'member.update'; nickname?: string; email?: string; birthYear?: string; gender?: string }
  | { type: 'member.phone' } // after auth.verify with purpose change_phone
  | { type: 'member.delete' } // after auth.verify with purpose delete
  // events
  | { type: 'event.join'; slug: string; answers?: RegAnswers; share: boolean; marketing: boolean; source?: string; key?: string } // key: a private event's secret link key
  | { type: 'event.leave'; slug: string }
  | { type: 'consent.set'; slug: string; kind: 'brand_marketing' | 'display'; on: boolean }
  | { type: 'pref.set'; slug: string; key: string; value: unknown } // frame, playGame, line …
  // stages
  | { type: 'quiz.answer'; slug: string; idx: number; answer: string | null }
  | { type: 'play.scan'; slug: string; token: string } // the staff QR (B7) — a signed link that carries game + score, one use, 2 minutes
  | { type: 'gallery.pick'; slug: string; photo: number }
  | { type: 'gallery.send'; slug: string }
  | { type: 'game.result'; slug: string; key: 'tap' | 'reaction' | 'memory' | 'spin'; display?: string; value?: number; booth?: boolean }
  | { type: 'profile.open'; slug: string }
  // points & coupons
  | { type: 'coupon.redeem'; slug: string; couponId: string }
  | { type: 'code.used'; code: string }
  // team sign-in (A2): work email + 6-digit code; every admin.* action and code.used needs it
  | { type: 'staff.request'; email: string }
  | { type: 'staff.verify'; email: string; code: string }
  | { type: 'staff.signOut' }
  | { type: 'admin.coupons.save'; slug: string; coupons: CouponInput[] }
  // organizer screens on the database (no team sign-in yet — `by` is the staff name shown in the audit log)
  | { type: 'admin.gallery.set'; slug: string; mediaId: string; state: 'approved' | 'hidden' } // B6 approve / hide / restore
  | { type: 'admin.gallery.approveAll'; slug: string }
  | { type: 'admin.pointRules.save'; slug: string; rules: PointRuleInput[] } // W1
  | { type: 'admin.event.save'; slug: string; patch: EventPatch } // E4 / E6
  | { type: 'admin.event.newLinkKey'; slug: string } // a new secret link for a private event — the old link stops working
  | { type: 'admin.participant.reveal'; slug: string; id: string } // R4 "Show full number (logged)"
  | { type: 'admin.member.reveal'; id: string } // A1
  | { type: 'admin.actions.save'; slug: string; actions: import('@/data/actions').GuestAction[] } // Set up → Guest actions
  | { type: 'action.tap'; slug: string; id: string } // a guest opened one of the event's action links (recorded once)
  | { type: 'admin.promos.save'; slug: string; promos: import('@/data/promotions').PromoInput[] } // Set up → Promotions: the whole list, in priority order
  | { type: 'promo.seen'; slug: string; ids: string[] } // the Profile tab showed these promotions (a view, at most once per 30 minutes)
  | { type: 'promo.tap'; slug: string; id: string } // the guest opened a promotion's link
  | { type: 'admin.missions.save'; slug: string; missions: import('@/data/missions').MissionInput[] } // Set up → Play missions: the whole list, in order
  | { type: 'admin.missions.resetQr'; slug: string; id: string } // new QR codes for one mission — the printed ones stop working
  | { type: 'mission.claim'; slug: string; token: string } // the guest scanned a result QR (first claim per mission counts)
  | { type: 'admin.participant.remove'; slug: string; id: string; confirm: string } // R4: take a guest out of this event (Krit, 14 Nov 2026) — confirm = the guest's pass number
  | { type: 'admin.member.delete'; id: string; confirm: string } // A1, CAPTURES staff: delete a whole CAPTURES ID — confirm = its member code
  | { type: 'admin.staff.save'; staff: StaffInput } // A3 — add or change a team account
  | { type: 'admin.staff.remove'; id: string } // A3
  | { type: 'admin.journey.save'; slug: string; journey: JourneyInput } // J1–J7 switches
  | { type: 'admin.boothCloud.pull'; slug: string } // Capture setup: ask the Captures Booth now for every open session of the event
  | { type: 'admin.form.save'; slug: string; form: FormQuestion[] } // R1 — the event's own questions
  | { type: 'admin.profileAsk.save'; slug: string; fields: string[] } // R1 — standard profile fields this event asks for (email, birthYear, gender)
  | { type: 'admin.quiz.save'; slug: string; quiz: QuizQuestion[] } // J3 — the Play quiz
  | { type: 'admin.attract.save'; slug: string; attract: AttractText } // J2 — the landing headline
  | { type: 'admin.participant.answers'; slug: string; id: string; answers: Answers } // R4 — staff fix a guest's answers
  | { type: 'admin.event.create'; event: EventCreate } // E2
  | { type: 'admin.event.delete'; slug: string } // E4 danger zone: an event nobody joined (CAPTURES staff)
  | { type: 'admin.event.purge'; slug: string; confirm: string } // E4 danger zone: every guest record of the event
  // booth claim (H10)
  | { type: 'claim.verify'; phone: string; code: string }
  | { type: 'claim.create'; nickname: string; share: boolean; marketing: boolean }
  // demo helpers on the home page
  | { type: 'reset'; mode: 'best' | 'fresh' };

export type CouponInput = {
  id: string; th: string; en: string; whereTh: string; whereEn: string; cost: number; stock: number; perPerson: number; on: boolean; icon?: string; prefix?: string;
};

/** W1 — one earn rule: stage 03 Play (once), 04 Capture (per session, cap = sessions), 05 Game (per game, cap = points). */
export type PointRuleInput = { stage: '03' | '04' | '05'; points: number; limitKind: 'once' | 'per_session' | 'per_game'; cap: number | null };

/** E4 / E6 — the Event fields the organizer can change. Only the keys sent are changed. */
export type StaffInput = { id?: string; email: string; name: string; role: string; events: string[] };
export type EventPatch = Partial<{
  name: string; dateTh: string; dateEn: string; placeTh: string; placeEn: string; status: 'draft' | 'open' | 'live' | 'ended'; isPublic: boolean;
  passName: string; passPrefix: string; shareVersion: string; mktVersion: string; liveGallery: boolean;
  /** YYYY-MM-DD, or null = keep forever */
  retentionUntil: string | null;
  look: Record<string, string>;
}>;

/** J1–J7 — which stages, frames, games and play games are on. Missing key = everything on; 01, 02, 04 and 08 cannot be turned off. */
/** J1–J7 — only the keys sent change; a list sent as null goes back to "all on". */
export type JourneyInput = { stagesOff?: string[]; captureOff?: string[]; frames?: string[] | null; games?: string[] | null; playGames?: string[] | null; boothEvent?: string | null };

/** E2 — a new event. */
export type EventCreate = {
  name: string; slug?: string; brand: string; dateEn: string; dateTh: string; placeEn: string; placeTh: string;
  look: { bg: string; fg: string; accent: string; mark: 'nike' | 'word' | 'image'; word?: string; logo?: string; cover: string };
  passName: string; passPrefix: string; status: 'draft' | 'open';
};

/** What an action returns besides the new state. */
export type ActionResult = {
  ok: boolean;
  error?: string;
  /** auth.request: the code to type (dev only — no SMS is sent) */
  devCode?: string;
  /** auth.request / staff.request: seconds before a new code can be sent (asking sooner gives back the same code) */
  resendIn?: number;
  /** auth.verify / claim.verify: does a CAPTURES ID exist for that phone */
  exists?: boolean;
  /** claim.*: were these photos already claimed before */
  /** claim.verify (no CAPTURES ID yet): the events holding photos for that number */
  waiting?: { slug: string; name: string; brand: string }[];
  /** claim.*: what came into the CAPTURES ID, per event */
  claimed?: { slug: string; name: string; sessions: number; files: number; points: number }[];
  already?: boolean;
  /** admin.boothCloud.pull: how many sessions came back with photos */
  pulled?: number;
  /** coupon.redeem: the code the guest got */
  code?: string;
  /** admin.participant.reveal / admin.member.reveal: the full phone number (the reveal is written to the audit log) */
  phone?: string;
  /** admin.event.create: the new event's slug */
  slug?: string;
  /** admin.event.purge: how many guest records were removed */
  removed?: number;
  /** mission.claim: the result this guest has for that mission (already = scanned before; the first one stays) */
  mission?: { missionId: string; resultId: string; points: number };
};
