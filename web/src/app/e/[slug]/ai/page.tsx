'use client';
/** T2a — 05 AI: custom AI page, pick a photo source, then make the AI image. Design: design/project/T2a-AI-Detail.dc.html */
import { useParams } from 'next/navigation';
import { BackHeader, Btn, H1, Hl, Icon, Main, Note, Phone, TabBar, ev } from '@/components/guest/ui';
import { AI_SOURCES } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

export default function AiDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const { demo, act } = useDemo();
  const allowed = demo.journey[slug]?.aiSources;
  const sources = AI_SOURCES.filter((s) => !allowed || allowed.includes(s.key));   // the photo sources this event allows (J5)
  const saved = demo.extra.aiSource as string | undefined;
  const source = saved && sources.some((s) => s.key === saved) ? saved : sources[0]?.key ?? 'booth';
  return (
    <Phone>
      <BackHeader href={ev('/quests', slug)} eyebrow="05 · AI · custom page" />
      <Main pad="18px 20px 24px" gap={10}>
        <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>Create your <Hl>Nike world</Hl></h1>
        <div style={sx('display: flex; gap: 12px; align-items: center; background: var(--surface-2); border-radius: 20px; padding: 12px')}>
          <span style={sx('width: 64px; height: 80px; flex: none; background: var(--surface-2); border: 1px solid var(--line); border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px')}>
            <Icon name="ai" size={22} sw={1.6} /><span style={sx('font-size: 14px; font-weight: 500')}>AI</span>
          </span>
          <span style={sx('display: flex; flex-direction: column; gap: 2px')}>
            <b style={sx('font-size: 15px; font-weight: 600')}>City Runner</b>
            <span style={sx('font-size: 14px; color: var(--fg-2)')}>{t('ลุคของงาน Nike Move Bangkok — กรุงเทพฯ กลางคืน')}</span>
          </span>
        </div>
        <span style={sx('font-size: 16px; font-weight: 600')}>{t('อัปโหลดรูปของคุณ')}</span>
        {sources.map((s) => {
          const on = s.key === source;
          return (
            <button key={s.key} type="button" aria-pressed={on} onClick={() => act({ type: 'pref.set', slug, key: 'aiSource', value: s.key })}
              style={sx(`${on ? 'border: 2px solid var(--fg); background: var(--accent)' : 'border: 1px solid var(--line); background: var(--surface)'}; border-radius: 18px; padding: 10px 12px; display: flex; align-items: center; gap: 12px; text-align: left; color: var(--fg); cursor: pointer; width: 100%; min-height: 60px`)}>
              <Icon name={s.icon} size={20} />
              <span style={sx('flex: 1; display: flex; flex-direction: column')}>
                <b style={sx('font-size: 15px; font-weight: 600')}>{t(s.th, s.en)}</b>
                <span style={sx('font-size: 14px; color: var(--muted)')}>{t(s.subTh, s.subEn)}</span>
              </span>
              {on && <Icon name="check" size={16} sw={3} />}
            </button>
          );
        })}
        <Note icon="lock">{t('ใช้รูปนี้ทำ AI เท่านั้น ไม่แชร์ต่อ · ไม่สำเร็จลองใหม่ได้ฟรี')}</Note>
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>
          <Btn href={ev('/ai/making', slug)} icon="ai">{t('สร้างรูป AI')}</Btn>
        </div>
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
