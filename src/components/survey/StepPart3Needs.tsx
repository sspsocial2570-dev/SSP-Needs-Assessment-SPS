import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import {
  NEEDS_ITEMS,
  NEEDS_SUB_TABS,
  SCORE_RATIO_33_OPTIONS,
  TIME_SLOTS_32_OPTIONS,
} from '../../data/surveySchema';
import type { DIRating, NeedsSubTabId, Part3Extras } from '../../types/survey';
import {
  LikertScaleButtons,
  MultiChoiceGroup,
  SingleChoiceGroup,
} from './QuestionControls';

interface StepPart3NeedsProps {
  ratings: Record<string, DIRating>;
  extras: Part3Extras;
  highlightMissing?: boolean;
  missingByTab?: Record<NeedsSubTabId, string[]>;
  initialSubTab?: NeedsSubTabId | null;
  onChange: (itemId: string, rating: DIRating) => void;
  onExtrasChange: (patch: Partial<Part3Extras>) => void;
}

export function StepPart3Needs({
  ratings,
  extras,
  highlightMissing,
  missingByTab,
  initialSubTab,
  onChange,
  onExtrasChange,
}: StepPart3NeedsProps) {
  const [activeTab, setActiveTab] = useState<NeedsSubTabId>(initialSubTab || '3.1');

  useEffect(() => {
    if (initialSubTab) {
      setActiveTab(initialSubTab);
    }
  }, [initialSubTab]);

  const currentTabDef = NEEDS_SUB_TABS.find((t) => t.id === activeTab)!;
  const tabItems = NEEDS_ITEMS.filter((i) => i.subTabId === activeTab);

  const totalCompleted = NEEDS_ITEMS.filter((i) => {
    const r = ratings[i.id];
    return r && r.d !== null && r.i !== null;
  }).length;

  const groupedSections: { title: string | null; items: typeof tabItems }[] = [];
  for (const item of tabItems) {
    const title = item.groupTitle || null;
    const last = groupedSections[groupedSections.length - 1];
    if (last && last.title === title) {
      last.items.push(item);
    } else {
      groupedSections.push({ title, items: [item] });
    }
  }

  return (
    <div className="space-y-5">
      {/* Header & Sub-tabs */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] mb-1">ตอนที่ 3 จาก 5</p>
            <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#0B1F3A]">
              ความต้องการที่จำเป็นด้านการจัดการเรียนรู้ กิจกรรมเสริมหลักสูตร การวัดผล สมรรถนะ และคุณลักษณะอันพึงประสงค์
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1 leading-relaxed">
              D (สภาพปัจจุบัน) = ที่ผ่านมาในโรงเรียนนักเรียนได้เรียน/ได้รับสิ่งนี้มากน้อยเพียงใด · I (ความคาดหวัง) = อยากให้แผน SSP มีหรือพัฒนาสิ่งนี้มากน้อยเพียงใด
            </p>
          </div>
          <div className="shrink-0 text-right">
            <span className="text-xs text-[#64748B] block">ตอบครบทั้ง D & I</span>
            <span className="font-heading text-lg font-semibold text-[#0B1F3A] tabular-nums">
              {totalCompleted} / {NEEDS_ITEMS.length} ข้อ
            </span>
          </div>
        </div>

        {/* 5 Sub-Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 pt-2 border-t border-[#E2E8F0]">
          {NEEDS_SUB_TABS.map((tab) => {
            const itemsInTab = NEEDS_ITEMS.filter((i) => i.subTabId === tab.id);
            const doneInTab = itemsInTab.filter((i) => {
              const r = ratings[i.id];
              return r && r.d !== null && r.i !== null;
            }).length;
            const active = activeTab === tab.id;
            const tabMissing = missingByTab ? missingByTab[tab.id].length : itemsInTab.length - doneInTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : highlightMissing && tabMissing > 0
                      ? 'bg-[#FFFBEB] border border-[#FCD34D] text-[#B45309]'
                      : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
                }`}
              >
                {tab.shortLabel} · {doneInTab}/{itemsInTab.length}
                {highlightMissing && tabMissing > 0 && !active && (
                  <AlertCircle className="w-3 h-3 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        <div className="pt-1">
          <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">{currentTabDef.title}</h3>
          <p className="text-xs text-[#64748B] mt-0.5">{currentTabDef.description}</p>
        </div>
      </div>

      {/* Compact Sticky Legend */}
      <div className="sticky top-[57px] z-20 bg-[#F8FAFC]/95 backdrop-blur-xs border-y border-[#E2E8F0] px-4 py-2 text-[11px] sm:text-xs text-[#334155] flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#334155]">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#475569] inline-block" />
          D = สภาพปัจจุบัน
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-[#1D4ED8]">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#1D4ED8] inline-block" />
          I = ความคาดหวัง
        </span>
        <span className="text-[#94A3B8] hidden sm:inline">|</span>
        <span className="tabular-nums text-[#64748B]">5 มากที่สุด · 4 มาก · 3 ปานกลาง · 2 น้อย · 1 น้อยที่สุด</span>
      </div>

      {/* Grouped Stacked Cards */}
      <div className="space-y-6">
        {groupedSections.map((group, gIdx) => (
          <section key={group.title || `g-${gIdx}`} className="space-y-3">
            {group.title && (
              <div className="px-3 py-2 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE]">
                <h4 className="font-heading text-sm sm:text-base font-semibold text-[#0B1F3A]">
                  {group.title} ({group.items.length} ข้อ)
                </h4>
              </div>
            )}

            <div className="space-y-3">
              {group.items.map((item) => {
                const current = ratings[item.id] || { d: null, i: null };
                const bothDone = current.d !== null && current.i !== null;
                const isMissingAlert = Boolean(highlightMissing && !bothDone);
                return (
                  <article
                    key={item.id}
                    className={`bg-white border rounded-2xl p-4 sm:p-5 transition-colors ${
                      bothDone
                        ? 'border-[#BFDBFE]'
                        : isMissingAlert
                          ? 'border-[#D97706] bg-[#FFFBEB]/40'
                          : 'border-[#E2E8F0]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
                            {item.code}
                          </span>
                          {bothDone ? (
                            <span className="inline-flex items-center gap-1 text-[#0D9488] font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              ครบทั้ง D และ I
                            </span>
                          ) : isMissingAlert ? (
                            <span className="inline-flex items-center gap-1 text-[#B45309] font-semibold">
                              <AlertCircle className="w-3.5 h-3.5" />
                              กรุณาเลือกให้ครบทั้ง D และ I
                            </span>
                          ) : null}
                        </div>
                        <p className="text-[15px] font-medium text-[#0F172A] leading-snug">
                          {item.statement}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#F1F5F9]">
                      <LikertScaleButtons
                        label="สภาพปัจจุบัน (D)"
                        value={current.d}
                        onChange={(d) => onChange(item.id, { ...current, d })}
                        tone="slate"
                      />
                      <LikertScaleButtons
                        label="ความคาดหวัง (I)"
                        value={current.i}
                        onChange={(i) => onChange(item.id, { ...current, i })}
                        tone="royal"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Tab-Specific Extra Questions & Open-Ended Textareas matching PDF Pages 13–18 */}
      {activeTab === '3.1' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-2.5">
          <label htmlFor="open31" className="block text-sm font-semibold text-[#0F172A]">
            ระบุแนวทางการจัดการเรียนการสอนในแผนสังคมศาสตร์เพิ่มเติมตามความสนใจ
          </label>
          <textarea
            id="open31"
            rows={3}
            maxLength={600}
            value={extras.open31}
            onChange={(e) => onExtrasChange({ open31: e.target.value })}
            placeholder="ระบุเพิ่มเติม..."
            className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
          />
        </div>
      )}

      {activeTab === '3.2' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-6">
          <div className="space-y-2.5">
            <label htmlFor="open32" className="block text-sm font-semibold text-[#0F172A]">
              ระบุกิจกรรมเสริมหลักสูตรพัฒนาผู้เรียนในแผนสังคมศาสตร์เพิ่มเติมตามความสนใจ
            </label>
            <textarea
              id="open32"
              rows={3}
              maxLength={600}
              value={extras.open32}
              onChange={(e) => onExtrasChange({ open32: e.target.value })}
              placeholder="ระบุเพิ่มเติม..."
              className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
            />
          </div>
          <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-[15px] font-semibold text-[#0F172A]">
                ช่วงเวลาที่สะดวกให้จัดกิจกรรมเสริม
              </h4>
              <span className="text-xs text-[#64748B]">เลือกได้มากกว่า 1 ข้อ</span>
            </div>
            <MultiChoiceGroup
              options={TIME_SLOTS_32_OPTIONS}
              values={extras.timeSlots32}
              onChange={(timeSlots32) => onExtrasChange({ timeSlots32 })}
            />
          </div>
        </div>
      )}

      {activeTab === '3.3' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-6">
          <div className="space-y-2.5">
            <label htmlFor="open33" className="block text-sm font-semibold text-[#0F172A]">
              ระบุวิธีการวัดและประเมินผลในแผนการเรียนสังคมศาสตร์อื่น ๆ ที่นักเรียนเห็นว่าเหมาะสมจะนำมาใช้
            </label>
            <textarea
              id="open33"
              rows={3}
              maxLength={600}
              value={extras.open33}
              onChange={(e) => onExtrasChange({ open33: e.target.value })}
              placeholder="ระบุเพิ่มเติม..."
              className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
            />
          </div>
          <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
            <h4 className="text-[15px] font-semibold text-[#0F172A]">
              สัดส่วนคะแนนที่นักเรียนเห็นว่าเหมาะสม (คะแนนระหว่างเรียนกับคะแนนสอบปลายภาค) (เลือก 1 ข้อ)
            </h4>
            <SingleChoiceGroup
              name="scoreRatio33"
              options={SCORE_RATIO_33_OPTIONS}
              value={extras.scoreRatio33}
              onChange={(scoreRatio33) => onExtrasChange({ scoreRatio33 })}
              columns={3}
            />
          </div>
        </div>
      )}

      {activeTab === '3.4' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-2.5">
          <label htmlFor="open34" className="block text-sm font-semibold text-[#0F172A]">
            สมรรถนะ (ความรู้ ทักษะ คุณลักษณะ) อื่น ๆ ที่ควรมีการพัฒนาในแผนการเรียนสังคมศาสตร์
          </label>
          <textarea
            id="open34"
            rows={3}
            maxLength={600}
            value={extras.open34}
            onChange={(e) => onExtrasChange({ open34: e.target.value })}
            placeholder="ระบุเพิ่มเติม..."
            className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
          />
        </div>
      )}

      {activeTab === '3.5' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-2.5">
          <label htmlFor="open35" className="block text-sm font-semibold text-[#0F172A]">
            คุณลักษณะอันพึงประสงค์อื่น ๆ ที่ควรมีการพัฒนาในแผนการเรียนสังคมศาสตร์
          </label>
          <textarea
            id="open35"
            rows={3}
            maxLength={600}
            value={extras.open35}
            onChange={(e) => onExtrasChange({ open35: e.target.value })}
            placeholder="ระบุเพิ่มเติม..."
            className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
          />
        </div>
      )}

      {/* Sub-tab quick switcher at bottom */}
      <div className="flex items-center justify-between gap-3 pt-2">
        {NEEDS_SUB_TABS.findIndex((t) => t.id === activeTab) > 0 ? (
          <button
            type="button"
            onClick={() => {
              const idx = NEEDS_SUB_TABS.findIndex((t) => t.id === activeTab);
              setActiveTab(NEEDS_SUB_TABS[idx - 1].id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
          >
            ← ดูด้านก่อนหน้า ({NEEDS_SUB_TABS[NEEDS_SUB_TABS.findIndex((t) => t.id === activeTab) - 1].shortLabel})
          </button>
        ) : (
          <div />
        )}
        {NEEDS_SUB_TABS.findIndex((t) => t.id === activeTab) < NEEDS_SUB_TABS.length - 1 && (
          <button
            type="button"
            onClick={() => {
              const idx = NEEDS_SUB_TABS.findIndex((t) => t.id === activeTab);
              setActiveTab(NEEDS_SUB_TABS[idx + 1].id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-4 py-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
          >
            ไปด้านถัดไป ({NEEDS_SUB_TABS[NEEDS_SUB_TABS.findIndex((t) => t.id === activeTab) + 1].shortLabel}) →
          </button>
        )}
      </div>
    </div>
  );
}
