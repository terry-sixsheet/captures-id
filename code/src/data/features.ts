/**
 * Home page → Features tab (Krit, 11 Nov 2026): what the platform does, split by phase, each with mock pictures.
 * Screens are named by code (routes and design names come from screens.ts); a mock is the design preview of that screen
 * (web/public/mocks, cut by scripts/make-mocks.py). Phases follow docs/decisions.md: the MVP, then phase 2, then what is not designed yet.
 */
export type Feature = {
  title: string;
  /** One or two plain Thai sentences: what the person gets. */
  th: string;
  guest?: string[];
  admin?: string[];
  /** Screen codes whose mock is shown, in order (phone mocks first reads best). */
  mocks?: string[];
  /** Shown in place of mocks when there is nothing to draw yet. */
  noMock?: string;
};
export type Phase = { key: 'mvp' | 'phase2' | 'later'; label: string; name: string; status: string; sub: string; features: Feature[]; todo?: string[] };

export const PHASES: Phase[] = [
  {
    key: 'mvp', label: 'Phase 1', name: 'MVP', status: 'พร้อมใช้ในแอปนี้',
    sub: 'หน้ารวมงาน → ลงทะเบียน → Captures booth → แต้มและคูปอง → โปรไฟล์ พร้อมฝั่ง admin ครบ',
    features: [
      { title: 'CAPTURES ID — บัญชีเดียวทุกงาน', th: 'สมัครด้วยเบอร์โทร + รหัส เห็นทุกงานในหน้ารวม แก้โปรไฟล์ ออกจากงาน หรือลบบัญชีได้เอง',
        guest: ['H1', 'H2', 'H3', 'H6', 'H7', 'H8', 'H9'], admin: ['A1'], mocks: ['H1', 'H2', 'H3'] },
      { title: 'ลงทะเบียน + Move Pass', th: 'หน้า landing ของงาน → ตอบคำถามของงาน → ยินยอม → ได้บัตร QR ใบเดียวใช้ทั้งงาน',
        guest: ['P1', 'P2', 'P3', 'K1'], admin: ['J2', 'R1'], mocks: ['P1', 'P2', 'P3'] },
      { title: 'Captures booth', th: 'ยื่น QR ให้ตู้ → ตู้ถ่าย → รูปเข้ามือถือทันที · ไม่มีบัตรก็ใส่เบอร์ที่ตู้ แล้วมารับรูปทีหลังได้',
        guest: ['P6', 'H10'], admin: ['J4', 'B5', 'D2'], mocks: ['P6', 'H10', 'J4'] },
      { title: 'แต้ม + คูปอง', th: 'ได้แต้มจากการถ่ายที่ตู้ → แลกคูปอง → ได้โค้ดสุ่ม 6 ตัว → ทีมงานเช็กโค้ดหน้างาน',
        guest: ['C1', 'C2', 'C3'], admin: ['W1', 'W2', 'W3'], mocks: ['C1', 'C3', 'W3'] },
      { title: 'โปรไฟล์ + ความเป็นส่วนตัว', th: 'ดูข้อมูลที่ลงทะเบียน รูป และแต้มของงาน · ถอนความยินยอมได้ทุกเมื่อ (PDPA)',
        guest: ['P7', 'P5', 'P8'], mocks: ['P7', 'P5'] },
      { title: 'Admin — Event hub + Users', th: 'ทีมเข้าด้วยอีเมลงาน สร้าง / แก้ / ลบงาน ดูผู้ใช้ทั้งหมด และกำหนดว่าใครเข้างานไหนได้',
        admin: ['A2', 'E1', 'E2', 'A1', 'A3'], mocks: ['E1', 'A1'] },
      { title: 'Admin — ดูแลงาน: Set up · Event day · Results', th: 'ตั้งค่างานและธีม ดูภาพรวมวันงาน แล้วดูโปรไฟล์ รายงาน และ export ทั้งหมด',
        admin: ['E3', 'E4', 'B5', 'R3', 'R4', 'D1', 'D3'], mocks: ['E3', 'R3', 'D1'] },
      { title: 'Booth API', th: 'ซอฟต์แวร์ตู้เรียก 3 ขั้น: ระบุตัวแขก → ส่งรูป → จบรอบ · ส่งซ้ำได้ ไม่นับแต้มซ้ำ',
        noMock: 'ไม่มีหน้าจอ — เป็นการเชื่อมต่อระหว่างตู้กับระบบ' },
    ],
  },
  {
    key: 'phase2', label: 'Phase 2', name: 'Coming soon', status: 'สร้างและทดสอบแล้ว · ปิดไว้',
    sub: 'แขกยังไม่เห็น ฝั่ง admin ขึ้น “Coming soon” · เปิดทั้งหมดได้ด้วยสวิตช์เดียว (PHASE2=on)',
    features: [
      { title: 'Play — เกมออฟไลน์ที่บูธ', th: 'เลือกเกมที่บูธ → เล่นกับทีมงาน → ตอบ quiz → สแกน QR ทีมงาน ได้ Move Type',
        guest: ['T5a', 'T5b', 'T5c'], admin: ['J3', 'B7'], mocks: ['T5a', 'T5b', 'T5c', 'B7'] },
      { title: 'Online game', th: 'มินิเกม 4 แบบบนมือถือ พร้อมอันดับ และจอใหญ่ที่บูธเกม',
        guest: ['T6a', 'T6b', 'T6d', 'T6e', 'T6f', 'T6c', 'K4'], admin: ['J6'], mocks: ['T6a', 'T6b', 'T6c', 'K4'] },
      { title: 'Live Gallery', th: 'แขกเลือกรูปส่งขึ้นจอในงาน ทีมงานเลือกอีกชั้นก่อนขึ้นจอ', guest: ['P6'], admin: ['B6'], mocks: ['B6'] },
      { title: 'Quest map', th: 'หน้าเดียวเห็นทุกสเตจของงาน และรู้ว่าทำอะไรไปแล้ว', guest: ['P4'], mocks: ['P4'] },
      { title: 'AI photo + video', th: 'ตู้สร้างรูป AI และวิดีโอ 6 วินาทีในรอบถ่ายเดียวกัน แล้วส่งเข้าแท็บ Captures booth',
        admin: ['J4'], noMock: 'ยังไม่มี mock — รอเลือก AI provider และสไตล์ของงาน' },
    ],
  },
  {
    key: 'later', label: 'ถัดไป', name: 'ก่อนใช้งานจริง', status: 'ยังไม่ได้ทำ',
    sub: 'สิ่งที่ต้องมีก่อนเปิดงานจริง — ยังไม่ได้ออกแบบหรือสร้าง',
    features: [],
    todo: ['ส่งรหัสเข้าสู่ระบบทาง SMS จริง (เลือกผู้ให้บริการในไทย)', 'นำแอปและฐานข้อมูลขึ้น online', 'ต่อซอฟต์แวร์ตู้ CAPTURES จริงเข้า Booth API', 'ที่เก็บไฟล์รูปจากตู้', 'ส่งอีเมลเชิญทีมงาน', 'ส่ง data เข้า CRM / LINE OA ของแบรนด์'],
  },
];
