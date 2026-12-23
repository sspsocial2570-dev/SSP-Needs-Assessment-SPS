import { AlertCircle } from 'lucide-react';
import {
  DESIRED_HIGHLIGHTS_OPTIONS,
  FEE_READINESS_OPTIONS,
  POST_DECISION_OPTIONS,
} from '../../data/surveySchema';
import type { Part5InterestData } from '../../types/survey';
import { MultiChoiceGroup, SingleChoiceGroup } from './QuestionControls';

interface StepPart5InterestProps {
  data: Part5InterestData;
  highlightMissing?: boolean;
  onChange: (patch: Partial<Part5InterestData>) => void;
}

export function StepPart5Interest({ data, highlightMissing, onChange }: StepPart5InterestProps) {
  const missingAny =
    data.desiredHighlights.length === 0 ||
    !data.feeReadiness ||
    !data.postGuidanceDecision ||
    !data.decisionReason.trim();
  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-medium text-[#1D4ED8] mb-1">ตอนที่ 5 จาก 5</p>
          <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#0B1F3A]">
            ความสนใจของผู้เรียนที่มีต่อแผนการเรียนสังคมศาสตร์และข้อมูลอื่น ๆ ที่เกี่ยวข้อง
          </h2>
          <p className="text-sm text-[#64748B] mt-1">
            กรุณาตอบให้ครบทั้ง 5.1–5.3 รวมถึงระบุเหตุผลประกอบการตัดสินใจในข้อ 5.3
          </p>
        </div>

        {highlightMissing && missingAny && (
          <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] text-xs sm:text-sm text-[#92400E] font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#D97706]" />
            <span>กรุณาตอบข้อ 5.1–5.3 และระบุเหตุผลประกอบการตัดสินใจให้ครบถ้วน</span>
          </div>
        )}

        {/* 5.1 */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8] tabular-nums mr-2">5.1</span>
              จุดเด่นที่อยากให้แผนการเรียนสังคมศาสตร์ของโรงเรียนมีมากที่สุด
            </h3>
            <span className="text-xs text-[#64748B]">เลือกไม่เกิน 2 ข้อ</span>
          </div>
          <MultiChoiceGroup
            options={DESIRED_HIGHLIGHTS_OPTIONS}
            values={data.desiredHighlights}
            onChange={(desiredHighlights) => onChange({ desiredHighlights })}
            maxSelect={2}
            otherValue={data.desiredHighlightsOther}
            onOtherChange={(desiredHighlightsOther) => onChange({ desiredHighlightsOther })}
          />
        </div>

        {/* 5.2 */}
        <div className="space-y-3 pt-6 border-t border-[#E2E8F0]">
          <h3 className="text-[15px] font-semibold text-[#0F172A] leading-snug">
            <span className="text-[#1D4ED8] tabular-nums mr-2">5.2</span>
            ความพร้อมด้านค่าใช้จ่ายเพิ่มเติมของแผนการเรียนสายสังคมศาสตร์ (ต่อภาคเรียน) หากหลักสูตรมีกิจกรรมเสริมพิเศษ เช่น ค่ายสัมมนา ศึกษาดูงาน วิทยากรภายนอก ติวเสริมความรู้ เป็นต้น สามารถสนับสนุนค่าใช้จ่ายเพิ่มเติมได้ในระดับใด (เลือก 1 ข้อ)
          </h3>
          <SingleChoiceGroup
            name="feeReadiness"
            options={FEE_READINESS_OPTIONS}
            value={data.feeReadiness}
            onChange={(feeReadiness) => onChange({ feeReadiness })}
          />
        </div>

        {/* 5.3 */}
        <div className="space-y-3 pt-6 border-t border-[#E2E8F0]">
          <h3 className="text-[15px] font-semibold text-[#0F172A] leading-snug">
            <span className="text-[#1D4ED8] tabular-nums mr-2">5.3</span>
            ระดับความสนใจและการตัดสินใจในการเข้าศึกษาต่อแผนการเรียนสังคมศาสตร์ (ระดับของความสนใจหลังได้รับข้อมูลการแนะแนวทางการศึกษาเกี่ยวกับสายสังคมศาสตร์) (เลือกได้ 1 ข้อ)
          </h3>

          <div className="grid grid-cols-1 gap-3">
            {POST_DECISION_OPTIONS.map((opt) => {
              const selected = data.postGuidanceDecision === opt.id;
              return (
                <div
                  key={opt.id}
                  className={`rounded-xl border transition-all overflow-hidden ${
                    selected
                      ? 'bg-[#EFF6FF]/60 border-[#2563EB]'
                      : 'bg-white border-[#E2E8F0] hover:border-[#BFDBFE]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        postGuidanceDecision: selected ? '' : opt.id,
                      })
                    }
                    className="min-h-[54px] w-full text-left px-4 py-3.5 flex items-start gap-3.5 cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                        selected ? 'border-[#1D4ED8] bg-[#1D4ED8]' : 'border-[#94A3B8] bg-white'
                      }`}
                    >
                      {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-semibold text-[#0B1F3A]">{opt.label}</span>
                      <span className="block text-xs text-[#64748B] mt-0.5">{opt.description}</span>
                    </span>
                  </button>

                  {selected && (
                    <div className="px-4 pb-4 pt-1">
                      <label htmlFor="decisionReason" className="block text-xs font-medium text-[#334155] mb-1.5">
                        ระบุเหตุผลประกอบการตัดสินใจ
                      </label>
                      <textarea
                        id="decisionReason"
                        rows={2}
                        maxLength={600}
                        value={data.decisionReason}
                        onChange={(e) => onChange({ decisionReason: e.target.value })}
                        placeholder="ระบุเหตุผลของคุณ..."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#BFDBFE] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
