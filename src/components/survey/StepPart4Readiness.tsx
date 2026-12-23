import { AlertCircle } from 'lucide-react';
import {
  CURRICULUM_SEQUENCE_OPTIONS,
  DEVICE_READINESS_OPTIONS,
  DIFFICULTY_LEVEL_OPTIONS,
  FOUNDATION_SUBJECTS_OPTIONS,
} from '../../data/surveySchema';
import type { Part4ReadinessData } from '../../types/survey';
import { MultiChoiceGroup, SingleChoiceGroup } from './QuestionControls';

interface StepPart4ReadinessProps {
  data: Part4ReadinessData;
  highlightMissing?: boolean;
  onChange: (patch: Partial<Part4ReadinessData>) => void;
}

export function StepPart4Readiness({ data, highlightMissing, onChange }: StepPart4ReadinessProps) {
  const missingAny =
    !data.difficultyLevel ||
    !data.curriculumSequence ||
    data.foundationSubjects.length === 0 ||
    data.deviceReadiness.length === 0;
  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-medium text-[#1D4ED8] mb-1">ตอนที่ 4 จาก 5</p>
          <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#0B1F3A]">
            ความพร้อมในการเรียนในแผนการเรียนสังคมศาสตร์
          </h2>
          <p className="text-sm text-[#64748B] mt-1">
            กรุณาตอบให้ครบทั้ง 4 ข้อ (4.1–4.4) ก่อนส่งแบบประเมิน
          </p>
        </div>

        {highlightMissing && missingAny && (
          <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] text-xs sm:text-sm text-[#92400E] font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#D97706]" />
            <span>กรุณาตอบข้อ 4.1–4.4 ที่ยังเว้นว่างให้ครบถ้วน</span>
          </div>
        )}

        {/* 4.1 */}
        <div className="space-y-3">
          <h3 className="text-[15px] font-semibold text-[#0F172A]">
            <span className="text-[#1D4ED8] tabular-nums mr-2">4.1</span>
            ระดับความยากของรายวิชาเพิ่มเติมในแผนการเรียนสังคมศาสตร์ (เลือกได้ 1 ข้อ)
          </h3>
          <SingleChoiceGroup
            name="difficultyLevel"
            options={DIFFICULTY_LEVEL_OPTIONS}
            value={data.difficultyLevel}
            onChange={(difficultyLevel) => onChange({ difficultyLevel })}
            otherValue={data.difficultyLevelOther}
            onOtherChange={(difficultyLevelOther) => onChange({ difficultyLevelOther })}
            columns={1}
          />
        </div>

        {/* 4.2 */}
        <div className="pt-6 border-t border-[#E2E8F0] space-y-3">
          <h3 className="text-[15px] font-semibold text-[#0F172A]">
            <span className="text-[#1D4ED8] tabular-nums mr-2">4.2</span>
            ลำดับการจัดรายวิชาตลอด 3 ปี (เลือก 1 ข้อ)
          </h3>
          <SingleChoiceGroup
            name="curriculumSequence"
            options={CURRICULUM_SEQUENCE_OPTIONS}
            value={data.curriculumSequence}
            onChange={(curriculumSequence) => onChange({ curriculumSequence })}
            columns={1}
          />
        </div>

        {/* 4.3 */}
        <div className="pt-6 border-t border-[#E2E8F0] space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8] tabular-nums mr-2">4.3</span>
              รายวิชาพื้นฐานที่อยากให้เสริมก่อนหรือควบคู่กับแผนการเรียนสังคมศาสตร์
            </h3>
            <span className="text-xs text-[#64748B]">เลือกได้หลายข้อ</span>
          </div>
          <MultiChoiceGroup
            options={FOUNDATION_SUBJECTS_OPTIONS}
            values={data.foundationSubjects}
            onChange={(foundationSubjects) => onChange({ foundationSubjects })}
          />
        </div>

        {/* 4.4 */}
        <div className="pt-6 border-t border-[#E2E8F0] space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8] tabular-nums mr-2">4.4</span>
              ความพร้อมด้านอุปกรณ์การเรียน
            </h3>
            <span className="text-xs text-[#64748B]">เลือกได้หลายข้อ</span>
          </div>
          <MultiChoiceGroup
            options={DEVICE_READINESS_OPTIONS}
            values={data.deviceReadiness}
            onChange={(deviceReadiness) => onChange({ deviceReadiness })}
            otherValue={data.deviceReadinessOther}
            onOtherChange={(deviceReadinessOther) => onChange({ deviceReadinessOther })}
            columns={1}
          />
        </div>
      </div>
    </div>
  );
}
