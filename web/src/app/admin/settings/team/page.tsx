'use client';
/** S1 — Settings: team & roles (people + what each role can do). Design: design/project/S1-TeamRoles.dc.html */
import { useState } from 'react';
import { AdminShell, Btn, Chip, Icon, Note, Section, Setting, TitleBlock } from '@/components/admin/ui';
import { sx } from '@/lib/sx';

const ROLES = ['Event Admin', 'Organizer', 'Booth Staff', 'Live Gallery Reviewer', 'Viewer'];
type Member = { ini: string; name: string; email: string; roles: string[]; where: string; status: string };
const MEMBERS: Member[] = [
  { ini: 'KC', name: 'Krit C.', email: 'krit@captures.co', roles: ['Event Admin'], where: 'All events', status: 'Active' },
  { ini: 'PA', name: 'Ploy A.', email: 'ploy@captures.co', roles: ['Organizer'], where: 'Nike Move Bangkok', status: 'Active' },
  { ini: 'BS', name: 'Beam S.', email: 'beam@captures.co', roles: ['Booth Staff'], where: 'Play Booth · Captures booth', status: 'On shift' },
  { ini: 'FJ', name: 'Fah J.', email: 'fah@captures.co', roles: ['Booth Staff', 'Live Gallery Reviewer'], where: 'Play Booth · Live Gallery', status: 'On shift' },
  { ini: 'MW', name: 'Mint W.', email: 'mint@nike-th.example', roles: ['Promotions Editor'], where: 'Nike Move Bangkok · brand team', status: 'Active' },
  { ini: 'NP', name: 'Nok P.', email: 'nok@nike-th.example', roles: ['Promotions Approver'], where: 'Nike Move Bangkok · brand team', status: 'Active' },
  { ini: 'TL', name: 'Ton L.', email: 'ton@agency.example', roles: ['Viewer'], where: 'Nike Move Bangkok · reports only', status: 'Active' },
];
// capability, then one mark per role: y = yes, m = masked / limited, - = no
const MATRIX: [string, string][] = [
  ['Set up the journey and stage setups (J1–J7)', 'yy---'], ['Edit the registration form and messages (R1, R2)', 'yy---'],
  ['Run booth and staff screens (B3, B7)', 'yyy--'], ['Review the Live Gallery and export for the projector (B6)', 'yy-y-'],
  ['See nicknames, Member IDs and stage progress', 'yymy-'],
  ['See phone numbers and emails', 'ym---'], ['See reports and the dashboard', 'yy--y'], ['Export participant data (consent-checked)', 'ym---'],
  ['Manage the team and roles', 'y----'],
];
const NEXT: Record<string, string> = { y: 'm', m: '-', '-': 'y' };
const WORD: Record<string, string> = { y: 'yes', m: 'masked', '-': 'no' };
const PEOPLE_COLS = 'minmax(0, 1.6fr) minmax(0, 1.6fr) minmax(0, 1.4fr) 110px';
const MATRIX_COLS = 'minmax(170px, 2.4fr) repeat(7, minmax(64px, 1fr))';

export default function TeamRoles() {
  const [members, setMembers] = useState<Member[]>(MEMBERS);
  const [matrix, setMatrix] = useState<string[]>(MATRIX.map((m) => m[1]));
  const [saved, setSaved] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Viewer');

  const flip = (r: number, c: number) => { setSaved(false); setMatrix((m) => m.map((row, i) => (i === r ? row.slice(0, c) + NEXT[row[c]] + row.slice(c + 1) : row))); };
  const invite = () => {
    if (!email.trim()) return;
    const ini = email.trim().slice(0, 2).toUpperCase();
    setMembers((ms) => [...ms, { ini, name: email.split('@')[0], email: email.trim(), roles: [role], where: 'Nike Move Bangkok', status: 'Invited' }]);
    setEmail(''); setInviting(false); setSaved(false);
  };

  return (
    <AdminShell nav="settings" current="Team & roles" crumbs={[['Settings', '/admin/settings/team'], 'Team & roles']}
      right={<Btn kind="primary" icon="check" onClick={() => setSaved(true)}>{saved ? 'Saved' : 'Save'}</Btn>}
      aside={<>
        <Section title="New roles for this journey">
          <Setting label="Booth Staff" sub="Captures console (B3) and the Play Booth phone (B7). Sees nicknames only." />
          <Setting label="Live Gallery Reviewer" sub="Approves, hides and exports photos (B6). Sees the photo, nickname and initial." />
        </Section>
        <Section title="Staff sign-in on the day">
          <Note icon="lock">Booth Staff open B3 / B7 with a 6-digit shift code from the Event Admin; codes end at 21:30. Lost phone → revoke the code here.</Note>
        </Section>
      </>}>
      <TitleBlock title="Team & roles"
        sub="Who can do what, with the least access each job needs. Contact details stay masked unless a role allows them. Every grant is logged."
        right={<Btn kind="primary" icon="plus" onClick={() => setInviting((v) => !v)}>Invite someone</Btn>} />
      {inviting && (
        <Section title="Invite someone" sub="They get an email with a sign-in link (A2). The invite is logged.">
          <form onSubmit={(e) => { e.preventDefault(); invite(); }} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '2 1 220px' }}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>Work email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" style={sx('height: 42px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; font-size: 13px')} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 180px' }}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>Role</span>
              <select value={role} onChange={(e) => setRole(e.target.value)} style={sx('height: 42px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; font-size: 13px')}>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
            <button type="submit" style={sx('height: 42px; padding: 0 20px; background: #231F20; color: #FFFFFF; border: 0; border-radius: 999px; font-size: 14px; font-weight: 500; cursor: pointer')}>Send invite</button>
          </form>
        </Section>
      )}
      <Section title="People" sub={`${members.length} people · Nike Thailand`} num={1}>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 640 }}>
            <div style={{ display: 'grid', gridTemplateColumns: PEOPLE_COLS, gap: 12, fontSize: 11, fontWeight: 600, color: '#5A5654', paddingBottom: 6 }}><span>Name</span><span>Role</span><span>Where</span><span>Status</span></div>
            {members.map((m) => (
              <div key={m.email} style={{ display: 'grid', gridTemplateColumns: PEOPLE_COLS, gap: 12, alignItems: 'center', padding: '10px 0', borderTop: '1px solid #E4E1DA' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span style={sx('width: 32px; height: 32px; border-radius: 50%; background: #F5F4EF; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex: none')}>{m.ini}</span>
                  <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}><b style={{ fontSize: 14 }}>{m.name}</b><span style={{ fontSize: 12, color: '#5A5654', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.email}</span></span>
                </span>
                <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>{m.roles.map((r) => <Chip key={r} kind="ink">{r}</Chip>)}</span>
                <span style={{ fontSize: 13, color: '#5A5654' }}>{m.where}</span>
                <span><Chip kind={m.status === 'Invited' ? 'warn' : 'ok'}>{m.status}</Chip></span>
              </div>
            ))}
          </div>
        </div>
      </Section>
      <Section title="What each role can do" sub="Reward Staff was removed with rewards (22 Oct 2026). Click a mark to change it: yes → masked → no." num={2}>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 720 }}>
            <div style={{ display: 'grid', gridTemplateColumns: MATRIX_COLS, gap: 8, alignItems: 'end', fontSize: 11, fontWeight: 600, color: '#5A5654', paddingBottom: 6 }}>
              <span>Can…</span>{ROLES.map((r) => <span key={r} style={{ textAlign: 'center', lineHeight: '13px' }}>{r}</span>)}
            </div>
            {MATRIX.map(([cap], r) => (
              <div key={cap} style={{ display: 'grid', gridTemplateColumns: MATRIX_COLS, gap: 8, alignItems: 'center', padding: '4px 0', borderTop: '1px solid #E4E1DA' }}>
                <span style={{ fontSize: 13 }}>{cap}</span>
                {matrix[r].split('').map((c, i) => (
                  <button key={i} type="button" onClick={() => flip(r, i)} aria-label={`${ROLES[i]} — ${cap}: ${WORD[c]}`}
                    style={{ all: 'unset', cursor: 'pointer', minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {c === 'y' ? <span style={{ color: '#2F6B4F' }}><Icon name="check" size={16} sw={3} /></span> : c === 'm' ? <Chip kind="muted">masked</Chip> : <span style={{ color: '#77726F' }}>—</span>}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
        {saved && <Note icon="check">Saved — every change to a role is written to the audit log.</Note>}
      </Section>
    </AdminShell>
  );
}
