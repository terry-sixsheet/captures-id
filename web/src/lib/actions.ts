/**
 * Everything the app can ask the server to do — one message type per action, shared by the client (lib/demo.tsx → act())
 * and the server (server/actions.ts → run()). Keep this the single list; add a case in both places when you add one.
 */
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
  | { type: 'event.join'; slug: string; answers?: RegAnswers; share: boolean; marketing: boolean; source?: string }
  | { type: 'event.leave'; slug: string }
  | { type: 'consent.set'; slug: string; kind: 'brand_marketing' | 'display'; on: boolean }
  | { type: 'pref.set'; slug: string; key: string; value: unknown } // frame, playGame, aiSource, line …
  // stages
  | { type: 'quiz.answer'; slug: string; idx: number; answer: string | null }
  | { type: 'play.scan'; slug: string }
  | { type: 'ai.done'; slug: string }
  | { type: 'gallery.pick'; slug: string; photo: number }
  | { type: 'gallery.send'; slug: string }
  | { type: 'game.result'; slug: string; key: 'tap' | 'reaction' | 'memory' | 'spin'; display?: string; value?: number; booth?: boolean }
  | { type: 'profile.open'; slug: string }
  // points & coupons
  | { type: 'coupon.redeem'; slug: string; couponId: string }
  | { type: 'code.used'; code: string; by?: string }
  | { type: 'admin.coupons.save'; slug: string; coupons: CouponInput[] }
  // booth claim (H10)
  | { type: 'claim.verify'; phone: string; code: string }
  | { type: 'claim.create'; nickname: string; share: boolean; marketing: boolean }
  // demo helpers on the home page
  | { type: 'reset'; mode: 'best' | 'fresh' };

export type CouponInput = {
  id: string; th: string; en: string; whereTh: string; whereEn: string; cost: number; stock: number; perPerson: number; on: boolean; icon?: string; prefix?: string;
};

/** What an action returns besides the new state. */
export type ActionResult = {
  ok: boolean;
  error?: string;
  /** auth.request: the code to type (dev only — no SMS is sent) */
  devCode?: string;
  /** auth.verify / claim.verify: does a CAPTURES ID exist for that phone */
  exists?: boolean;
  /** claim.*: were these photos already claimed before */
  already?: boolean;
  /** coupon.redeem: the code the guest got */
  code?: string;
};
