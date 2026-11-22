/**
 * Play missions (Krit, 18 Nov 2026) — offline games at the event, shown in the guest's Mission tab.
 * The guest plays at the booth, staff hand over the printed QR of the result (stuck on the merchandise), the guest scans it
 * and gets that result's points. One claim per guest per mission: the first one counts (a later, better QR changes nothing).
 * Set up in Set up → Play missions; QR codes are exported there (PNG per result, or a print sheet).
 */
export type MissionResultInput = { id: string; labelTh: string; labelEn: string; points: number };
export type MissionInput = { id: string; nameTh: string; nameEn: string; howTh: string; howEn: string; whereTh: string; whereEn: string; image: string; on: boolean; results: MissionResultInput[] };

/** What a guest is given for each mission that is on. */
export type GuestMission = {
  id: string; name: string; nameEn: string; how: string; howEn: string; where: string; whereEn: string; image: string;
  results: { id: string; label: string; labelEn: string; points: number }[];
  /** this guest's result, once scanned */
  claimed: { resultId: string; points: number; at: string } | null;
};

export const MAX_MISSIONS = 12;
export const MAX_RESULTS = 8;

/** Sample missions for Nike Move Bangkok (written once by the seed, as the event team would). */
export const SAMPLE_MISSIONS: Record<string, Omit<MissionInput, 'id'>[]> = {
  'nike-move-bkk': [
    { nameTh: 'Speed Dash 20 เมตร', nameEn: 'Speed Dash 20 m', howTh: 'วิ่งสปรินต์ 20 เมตร จับเวลาด้วยเซนเซอร์ เล่นได้คนละ 1 รอบ', howEn: 'Sprint 20 metres, timed by sensors. One run each.',
      whereTh: 'โซน A · ข้างเวที', whereEn: 'Zone A · next to the stage', image: '/missions/speed-dash.svg', on: true,
      results: [{ id: '', labelTh: 'ต่ำกว่า 4 วินาที', labelEn: 'Under 4 seconds', points: 50 }, { id: '', labelTh: '4–6 วินาที', labelEn: '4–6 seconds', points: 30 }, { id: '', labelTh: 'ร่วมสนุก', labelEn: 'Took part', points: 10 }] },
    { nameTh: 'Penalty Kick', nameEn: 'Penalty Kick', howTh: 'ยิงจุดโทษ 3 ลูก นับลูกที่เข้าประตู', howEn: 'Take 3 penalties — count the goals.',
      whereTh: 'โซน C · สนามหญ้าเทียม', whereEn: 'Zone C · the turf pitch', image: '/missions/penalty-kick.svg', on: true,
      results: [{ id: '', labelTh: 'เข้า 3 ลูก', labelEn: '3 goals', points: 40 }, { id: '', labelTh: 'เข้า 1–2 ลูก', labelEn: '1–2 goals', points: 20 }, { id: '', labelTh: 'ร่วมสนุก', labelEn: 'Took part', points: 10 }] },
  ],
};
