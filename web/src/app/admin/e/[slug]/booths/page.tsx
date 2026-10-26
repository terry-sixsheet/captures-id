'use client';
/** B2 — Booths & Media: which booth serves which stage. Design: design/project/B2-BoothAssignment.dc.html */
import { useState, type ReactNode } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, Btn, Chip, Note, Section, Setting, TitleBlock, ToggleRow } from '@/components/admin/ui';
import { boothTabs, useAe } from '@/data/admin-journey';
import { StageCode, Status } from '../journey/_kit';

function BoothCard({ code, stage, booth, st, setup, children }: { code: string; stage: string; booth: string; st: string; setup: string; children: ReactNode }) {
  return (
    <section style={sx('background: #FFFFFF; border-radius: 24px; padding: 16px 18px; display: flex; flex-direction: column; gap: 8px')}>
      <div style={sx('display: flex; align-items: center; gap: 10px; flex-wrap: wrap')}>
        <StageCode code={code} />
        <span style={sx('flex: 1; min-width: 160px; display: flex; flex-direction: column')}><b style={{ fontSize: 15, fontWeight: 600 }}>{stage}</b><span style={{ fontSize: 12, color: '#5A5654' }}>{booth}</span></span>
        <Status text={st} />
        <Btn href={setup} icon="gear">Stage setup</Btn>
      </div>
      {children}
    </section>
  );
}

export default function BoothAssignment() {
  const a = useAe();
  const [greet, setGreet] = useState(true);
  const [mt, setMt] = useState(true);
  const [added, setAdded] = useState(false);
  return (
    <AdminShell crumbs={[['Booths & Media', a('/booths')], 'Booths by stage']} current="Booths & Media" subtabs={boothTabs(a)} currentTab={a('/booths')}
      aside={<>
        <Section title="At every booth">
          <ToggleRow label="Greet by nickname" sub={greet ? '“Welcome back, Best” after the Move Pass scan' : 'Off: the booth says “Welcome” only'} on={greet} onChange={setGreet} />
          <ToggleRow label="Show the Move Type" sub="Speed / Power / Energy chip next to the name" on={mt} onChange={setMt} />
          <Note icon="lock">Booth screens show the nickname only — never the full name or phone number.</Note>
        </Section>
        <Section title="Booths in this event" sub={added ? '6 assigned · 0 spare' : '5 assigned · 1 spare'}>
          {[['K1 LED portal', '01 Attract', 'Online'], ['B-06 Play Booth', '03 Play', 'Online'], ['B-04 Captures booth', '04 Capture', 'Online'], ['K4 Game Booth', '07 Game', 'Online'],
            ['B-07 Register kiosk', added ? '02 Register' : 'Not assigned', added ? 'Online' : 'Spare']].map(([n, s, st]) => (
            <Setting key={n} label={n} sub={s}><Status text={st} /></Setting>
          ))}
          <Btn href="/admin/booths">Booth registry</Btn>
        </Section>
      </>}>
      <TitleBlock title="Booths by stage" sub="Which booth serves which stage, and what it does when a guest arrives. Every booth scans the Move Pass and greets the guest by nickname."
        right={<Btn kind="primary" icon={added ? 'check' : 'plus'} onClick={() => setAdded(true)}>{added ? 'B-07 added to 02 Register' : 'Add a booth to a stage'}</Btn>} />
      <BoothCard code="01" stage="Attract · LED portal" booth="K1 LED portal · entrance" st="Online" setup={a('/journey/attract')}>
        <Setting label="Loop" sub="Campaign + live count + register QR (set in J2)"><Chip kind="ink">20 s</Chip></Setting>
      </BoothCard>
      {added && (
        <BoothCard code="02" stage="Register · Register Booth" booth="B-07 Register kiosk · walk-ins" st="Online" setup={a('/registration')}>
          <Setting label="Kiosk" sub="Shared registration for walk-ins; the Move Pass is sent by SMS"><Chip kind="ink">Tablet kiosk</Chip></Setting>
        </BoothCard>
      )}
      <BoothCard code="03" stage="Play · Play Booth" booth="B-06 · staff phones: Beam S., Fah J." st="Online" setup={a('/journey/play')}>
        <Setting label="Booth game" sub="Touch Reaction wall; staff type the score on B7"><Chip kind="ink">Touch Reaction</Chip></Setting>
        <Setting label="Result QR" sub="One scan, 2 minutes; fallback: scan the Move Pass"><Chip kind="ink">2 min</Chip></Setting>
      </BoothCard>
      <BoothCard code="04" stage="Capture · Captures booth" booth="B-04 · Studio Kiosk · console B3" st="Online" setup={a('/journey/capture')}>
        <Setting label="Guest arrives with" sub="The QR from their Captures booth tab (frame already picked)"><Chip kind="ink">Captures QR</Chip></Setting>
        <Setting label="Session" sub="4 shots · GIF · print 1 copy"><Chip kind="ink">4 shots</Chip></Setting>
        <Setting label="Idle screen" sub="“Show your Captures QR to start”"><Chip kind="ok">On</Chip></Setting>
        <div style={sx('display: flex; gap: 8px; flex-wrap: wrap')}><Btn href={a('/booths/console')} icon="booth">Open the console (B3)</Btn><Btn href={a('/booths/states')}>Console states (B4)</Btn></div>
      </BoothCard>
      <BoothCard code="07" stage="Game · Game Booth" booth="K4 · B-05" st="Online" setup={a('/journey/game')}>
        <Setting label="Game" sub="Tap challenge on the big screen; best and last score shown"><Chip kind="ink">Tap challenge</Chip></Setting>
      </BoothCard>
      <Note>02 Register, 05 AI (custom page), 06 Live Gallery and 08 Profile happen on the guest’s phone — no booth needed. A Register Booth kiosk (B-07) can be added for walk-ins.</Note>
    </AdminShell>
  );
}
