/**
 * What a guest reads when the server refuses something (QA pass, 20 Nov 2026: forms used to stay silent).
 * `t` is useLang().t — Thai first, English second.
 */
type T = (th: string, en?: string) => string;

const KNOWN: Record<string, [string, string]> = {
  nickname: ['ชื่อเล่นต้องมี 1–40 ตัวอักษร', 'Nickname must be 1–40 characters'],
  email: ['อีเมลไม่ถูกต้อง ลองตรวจอีกครั้ง', 'That email does not look right'],
  'birth year': ['ปีเกิดไม่ถูกต้อง ใส่เป็น ค.ศ. 4 หลัก เช่น 1998', 'Birth year must be 4 digits, e.g. 1998'],
  gender: ['เลือกเพศจากตัวเลือก', 'Pick a gender from the list'],
  exists: ['เบอร์นี้มี CAPTURES ID แล้ว — เข้าสู่ระบบแทน', 'This number already has a CAPTURES ID — sign in instead'],
  'verify your phone first': ['ยืนยันเบอร์ด้วยรหัส SMS ก่อน', 'Confirm your number with the SMS code first'],
  'sign in first': ['เข้าสู่ระบบก่อน', 'Sign in first'],
  'not joined': ['ยังไม่ได้เข้าร่วมงานนี้', 'You have not joined this event'],
  event: ['ไม่พบงานนี้', 'This event was not found'],
  'no such event': ['ไม่พบงานนี้', 'This event was not found'],
  'This event is not open for registration': ['งานนี้ปิดรับลงทะเบียนแล้ว', 'This event is not open for registration'],
  'Registration answers are too long': ['คำตอบยาวเกินไป ลองย่อให้สั้นลง', 'Your answers are too long — shorten them'],
  'missing answers': ['ตอบคำถามที่จำเป็นให้ครบก่อน', 'Answer the required questions first'],
};

export function guestError(code: string | undefined, t: T): string {
  const k = KNOWN[code ?? ''];
  return k ? t(k[0], k[1]) : t('ทำไม่สำเร็จ ลองใหม่อีกครั้ง', 'That did not work — try again');
}
