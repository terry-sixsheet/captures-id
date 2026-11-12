'use client';
/**
 * The standard profile fields THIS event asks for that the guest's CAPTURES ID does not have yet (R1 → Event.journey.profileAsk,
 * 11 Nov 2026). Shown while joining — in registration (P2) and quick join (H5); what the guest types is saved to the common
 * profile, so the next event that asks finds it there. Email and birth year must be filled; gender offers "prefer not to say".
 */
import { useState } from 'react';
import { FIELD } from '@/components/guest/ui';
import { missingProfile, PROFILE_FIELDS, profileAskOf, validBirthYear, validEmail } from '@/data/form';
import type { DemoState, JourneyConfig, ProfileField } from '@/lib/state';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

type Gender = DemoState['member']['gender'];
const GENDERS: Gender[] = ['หญิง', 'ชาย', 'ไม่ระบุ'];
const GENDER_EN: Record<string, string> = { 'หญิง': 'Female', 'ชาย': 'Male', 'ไม่ระบุ': 'Prefer not to say' };

/** What to ask this member for this event: the missing must-fill fields, and gender when it is asked and still unsaid. */
export function profileNeed(journey: JourneyConfig | undefined, member: DemoState['member']): ProfileField[] {
  const ask = profileAskOf(journey);
  return [...missingProfile(ask, member), ...(ask.includes('gender') && member.gender === 'ไม่ระบุ' ? (['gender'] as ProfileField[]) : [])];
}

/** What a brand receives from the CAPTURES ID when the guest shares: nickname + phone always, plus the fields the event asks for — as words for the guest. */
export function sharedFields(ask: ProfileField[]): { th: string; en: string } {
  const extra = PROFILE_FIELDS.filter((f) => ask.includes(f.key));
  return { th: ['ชื่อเล่น', 'เบอร์', ...extra.map((f) => f.th)].join(' '), en: ['nickname', 'phone', ...extra.map((f) => f.en.toLowerCase())].join(', ') };
}

export type ProfileDraft = { email: string; birthYear: string; gender: Gender };
/** The inputs a caller keeps: start empty, send what was filled with `member.update`. */
export function useProfileDraft(): [ProfileDraft, (d: ProfileDraft) => void] {
  return useState<ProfileDraft>({ email: '', birthYear: '', gender: 'ไม่ระบุ' });
}
/** Every must-fill field of `need` has a real value in the draft. */
export const draftOk = (need: ProfileField[], d: ProfileDraft) =>
  (!need.includes('email') || validEmail(d.email)) && (!need.includes('birthYear') || validBirthYear(d.birthYear));
/** The part of the draft to save: only what was asked. */
export const draftPatch = (need: ProfileField[], d: ProfileDraft) => ({
  ...(need.includes('email') ? { email: d.email.trim() } : {}),
  ...(need.includes('birthYear') ? { birthYear: d.birthYear.trim() } : {}),
  ...(need.includes('gender') ? { gender: d.gender } : {}),
});

export function ProfileAsk({ need, draft, onChange, brand }: { need: ProfileField[]; draft: ProfileDraft; onChange: (d: ProfileDraft) => void; brand: string }) {
  const { t, lang } = useLang();
  if (need.length === 0) return null;
  const name = (k: ProfileField) => { const f = PROFILE_FIELDS.find((x) => x.key === k)!; return lang === 'en' ? f.en : f.th; };
  return (
    <section aria-label={t('งานนี้ขอข้อมูลเพิ่ม', 'This event asks for more')} style={sx('background: var(--surface); border-radius: 24px; padding: 14px 16px; display: flex; flex-direction: column; gap: 12px')}>
      <div style={sx('display: flex; flex-direction: column; gap: 2px')}>
        <b style={{ fontSize: 16, fontWeight: 600 }}>{t('งานนี้ขอข้อมูลเพิ่ม', 'This event asks for more')}</b>
        <span style={sx('font-size: 14px; color: var(--fg-2)')}>{t(`${brand} ขอ ${need.map(name).join(' · ')} — กรอกครั้งเดียว เก็บใน CAPTURES ID ของคุณ งานถัดไปไม่ต้องกรอกอีก`, `${brand} asks for your ${need.map(name).join(' · ').toLowerCase()} — typed once and kept in your CAPTURES ID, so the next event will not ask again`)}</span>
      </div>
      {need.includes('email') && (
        <label style={sx('display: flex; flex-direction: column; gap: 6px')}>
          <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('อีเมล', 'Email')}</span>
          <input type="email" inputMode="email" autoComplete="email" value={draft.email} onChange={(e) => onChange({ ...draft, email: e.target.value })} placeholder="name@example.com" style={sx(FIELD)} />
        </label>
      )}
      {need.includes('birthYear') && (
        <label style={sx('display: flex; flex-direction: column; gap: 6px')}>
          <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('ปีเกิด', 'Birth year')}</span>
          <input inputMode="numeric" maxLength={4} value={draft.birthYear} onChange={(e) => onChange({ ...draft, birthYear: e.target.value.replace(/\D/g, '') })} placeholder="2541" style={sx(`${FIELD}; font-variant-numeric: tabular-nums`)} />
        </label>
      )}
      {need.includes('gender') && (
        <div role="radiogroup" aria-label={t('เพศ', 'Gender')} style={sx('display: flex; flex-direction: column; gap: 6px')}>
          <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('เพศ', 'Gender')}</span>
          <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
            {GENDERS.map((g) => {
              const on = draft.gender === g;
              return (
                <button key={g} type="button" role="radio" aria-checked={on} onClick={() => onChange({ ...draft, gender: g })}
                  style={sx(`min-height: 48px; padding: 0 18px; display: inline-flex; align-items: center; font-size: 15px; font-weight: 500; border-radius: 999px; cursor: pointer; ${on ? 'background: var(--cta-bg); color: var(--cta-fg); border: 1px solid var(--cta-bg)' : 'background: var(--bg); color: var(--fg); border: 1px solid var(--line)'}`)}>
                  {lang === 'en' ? GENDER_EN[g] : g}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
