'use client';
/**
 * The guest's state, loaded from the server (GET /api/state) and changed through actions (POST /api/act).
 * Nothing is kept in the browser any more: the database on this PC holds it, so it survives a reload and works across devices.
 * Pages read `demo` (the same shape as before) and call `act({ type: '…' })`; `ready` is false until the first load.
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Action, ActionResult } from './actions';
import { EMPTY, type DemoState } from './state';
import { setEventsCache } from '@/data/sample';
import { linkKeyFor } from './event-link';

export { EMPTY };
export type { Coupon, DemoState, Gender, PointEntry, PointRule, Redemption } from './state';

type Ctx = {
  demo: DemoState;
  ready: boolean;
  /** run one action on the server; the new state comes back and replaces `demo` */
  act: (action: Action) => Promise<ActionResult>;
  /** reload the state from the server */
  refresh: () => Promise<void>;
  /** home page: back to the sample guest Best, or a brand-new guest */
  reset: (fresh?: boolean) => Promise<void>;
};
/** ?event=<slug> when this page is an event's own page (/e/<slug>…), so a private event opened by its link is included in the state. */
const pageEvent = () => {
  const m = typeof window !== 'undefined' ? window.location.pathname.match(/^\/e\/([a-z0-9-]+)/) : null;
  if (!m) return '';
  const k = linkKeyFor(m[1]); // a private event: its secret key (from ?k= in the link, kept in this browser)
  return `?event=${m[1]}${k ? `&k=${encodeURIComponent(k)}` : ''}`;
};

const DemoContext = createContext<Ctx>({ demo: EMPTY, ready: false, act: async () => ({ ok: false }), refresh: async () => {}, reset: async () => {} });

export function DemoProvider({ children }: { children: ReactNode }) {
  const [demo, setDemo] = useState<DemoState>(EMPTY);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const r = await fetch(`/api/state${pageEvent()}`, { cache: 'no-store' });
      if (r.ok) { const st = (await r.json()) as DemoState; setEventsCache(st.events); setDemo(st); }
    } finally { setReady(true); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const act = useCallback(async (action: Action): Promise<ActionResult> => {
    const r = await fetch(`/api/act${pageEvent()}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(action) });
    const data = (await r.json()) as ActionResult & { state?: DemoState };
    if (data.state) { setEventsCache(data.state.events); setDemo(data.state); }
    return data;
  }, []);

  const reset = useCallback(async (fresh = false) => { await act({ type: 'reset', mode: fresh ? 'fresh' : 'best' }); }, [act]);

  // nothing is drawn until the state has arrived, so a page never flashes the signed-out version first
  return (
    <DemoContext.Provider value={{ demo, ready, act, refresh, reset }}>
      {ready ? children : <div role="status" aria-live="polite" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#77726F', fontSize: 14 }}>Loading…</div>}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  return useContext(DemoContext);
}
