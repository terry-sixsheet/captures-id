/**
 * MVP and phase 2 (Krit, 11 Nov 2026). The MVP is the events hub, register & pass, the Captures booth (photos), points & coupons, profile, and the admin
 * side for them. Phase 2 is 03 Play (offline), 05 Game (online), and Capture's AI image and Live Gallery: built and tested, switched off for the whole
 * platform until `PHASE2=on` is set in web/.env (then restart the app). Guests don't see phase 2 at all; the admin side shows it as "Coming soon".
 * When phase 2 is on, each event's own switches (Play setup, Game setup, Capture setup) still apply on top.
 */
import type { JourneyConfig } from './state';

export const PHASE2_STAGES = ['03', '05'];
const ALL_STAGES = ['01', '02', '03', '04', '05', '06'];

export const stageIsOn = (j: JourneyConfig | undefined, code: string, phase2: boolean) => (phase2 || !PHASE2_STAGES.includes(code)) && !(j?.stagesOff ?? []).includes(code);
export const extraIsOn = (j: JourneyConfig | undefined, extra: 'ai' | 'gallery', phase2: boolean) => phase2 && !(j?.captureOff ?? []).includes(extra);
/** The stages a guest can do in this event — what "finished all stages" counts. */
export const stagesOnOf = (j: JourneyConfig | undefined, phase2: boolean) => ALL_STAGES.filter((c) => stageIsOn(j, c, phase2));
