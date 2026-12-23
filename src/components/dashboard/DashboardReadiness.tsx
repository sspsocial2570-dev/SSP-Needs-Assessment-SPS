import { useMemo, useState } from 'react';
import { Search, MessageSquareText } from 'lucide-react';
import type { SurveySubmission } from '../../types/survey';
import {
  computeMultiChoiceCounts,
  computeSingleChoiceCounts,
  type FrequencyRow,
} from '../../utils/analytics';
import { PrintSectionButton } from './PrintSectionButton';

interface DashboardReadinessProps {
  items: SurveySubmission[];
}

function MetricCardList({
  id,
  title,
  subtitle,
  rows,
  color = '#1D4ED8',
}: {
  id: string;
  title: string;
  subtitle?: string;
  rows: FrequencyRow[];
  color?: string;
}) {
  const maxPct = rows.length > 0 ? Math.max(...rows.map((r) => r.pct), 1) : 1;
  return (
    <section id={id} className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">{title}</h3>
          {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
        </div>
        <PrintSectionButton targetId={id} />
      </div>
      <div className="space-y-3">
        {rows.map((row) => (
          <div key={row.label} className="space-y-1">
            <div className="flex justify-between gap-2 text-xs">
              <span className="text-[#0F172A] leading-snug">{row.label}</span>
              <span className="font-medium tabular-nums text-[#0B1F3A] shrink-0">
                {row.count} ({row.pct.toFixed(1)}%)
              </span>
            </div>
            <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${(row.pct / maxPct) * 100}%`, backgroundColor: color }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DashboardReadiness({ items }: DashboardReadinessProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const timeSlots32 = computeMultiChoiceCounts(items, (s) => s.part3Extras.timeSlots32);
  const scoreRatio33 = computeSingleChoiceCounts(items, (s) => s.part3Extras.scoreRatio33);
  const difficulty41 = computeSingleChoiceCounts(items, (s) => s.part4Readiness.difficultyLevel);
  const sequence42 = computeSingleChoiceCounts(items, (s) => s.part4Readiness.curriculumSequence);
  const foundation43 = computeMultiChoiceCounts(items, (s) => s.part4Readiness.foundationSubjects);
  const devices44 = computeMultiChoiceCounts(items, (s) => s.part4Readiness.deviceReadiness);
  const highlights51 = computeMultiChoiceCounts(items, (s) => s.part5Interest.desiredHighlights);
  const fee52 = computeSingleChoiceCounts(items, (s) => s.part5Interest.feeReadiness);

  const reasons = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items
      .filter((s) => s.part5Interest.decisionReason && s.part5Interest.decisionReason.trim().length > 0)
      .filter((s) =>
        q
          ? s.part5Interest.decisionReason.toLowerCase().includes(q) ||
            s.part5Interest.postGuidanceDecision.toLowerCase().includes(q) ||
            s.gradeLevel.toLowerCase().includes(q)
          : true,
      );
  }, [items, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MetricCardList id="rd-32" title="3.2 ช่วงเวลาที่สะดวกจัดกิจกรรมเสริม" rows={timeSlots32} color="#0D9488" />
        <MetricCardList id="rd-33" title="3.3 สัดส่วนคะแนนระหว่างเรียน : ปลายภาค" rows={scoreRatio33} color="#0F2A56" />
        <MetricCardList id="rd-41" title="4.1 ระดับความยากของรายวิชาเพิ่มเติม" rows={difficulty41} color="#1D4ED8" />
        <MetricCardList id="rd-42" title="4.2 ลำดับการจัดรายวิชาตลอด 3 ปี" rows={sequence42} color="#0F2A56" />
        <MetricCardList id="rd-43" title="4.3 รายวิชาพื้นฐานที่อยากให้เสริม" rows={foundation43} color="#0D9488" />
        <MetricCardList id="rd-44" title="4.4 ความพร้อมด้านอุปกรณ์การเรียน" rows={devices44} color="#2563EB" />
        <MetricCardList id="rd-51" title="5.1 จุดเด่นที่อยากให้แผน SSP มีมากที่สุด" rows={highlights51} color="#1D4ED8" />
        <MetricCardList id="rd-52" title="5.2 ความพร้อมด้านค่าใช้จ่ายเพิ่มเติม/ภาคเรียน" rows={fee52} color="#D97706" />
      </div>

      {/* Decision Reasons (5.3) */}
      <section id="rd-53-reasons" className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-[#1D4ED8]" />
            <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">
              เหตุผลประกอบการตัดสินใจ ข้อ 5.3 ({reasons.length} ความคิดเห็น)
            </h3>
            <PrintSectionButton targetId="rd-53-reasons" />
          </div>
          <div className="no-print relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาคำสำคัญ..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-xs focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
            />
          </div>
        </div>

        {reasons.length === 0 ? (
          <p className="text-sm text-[#64748B] py-6 text-center">ไม่พบข้อความที่ตรงกับคำค้นหา</p>
        ) : (
          <div className="divide-y divide-[#E2E8F0] max-h-[380px] overflow-y-auto pr-1">
            {reasons.slice(0, 60).map((item) => (
              <div key={item.id} className="py-3.5 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#64748B] tabular-nums">
                  <span className="font-medium text-[#0B1F3A]">{item.gradeLevel}</span>
                  <span>·</span>
                  <span>ห้อง {item.classroom}</span>
                  <span>·</span>
                  <span className="text-[#1D4ED8] font-medium">
                    {item.part5Interest.postGuidanceDecision.includes('สนใจอย่างยิ่ง')
                      ? 'สนใจอย่างยิ่ง (อันดับ 1)'
                      : item.part5Interest.postGuidanceDecision}
                  </span>
                </div>
                <p className="text-sm text-[#334155] leading-relaxed">
                  “{item.part5Interest.decisionReason}”
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
