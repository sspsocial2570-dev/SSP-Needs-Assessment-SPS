import { useState } from 'react';
import {
  CheckCircle2,
  Send,
  Edit3,
  Copy,
  Check,
  BarChart3,
  FilePlus2,
  AlertCircle,
  Loader2,
  Cloud,
  HardDrive,
  ArrowRight,
} from 'lucide-react';
import { buildPairKey } from '../../data/surveySchema';
import type { NeedsSubTabId, SurveyDraft } from '../../types/survey';
import type { SubmitOutcome } from '../../services/storage';
import type { SurveyValidationResult } from '../../utils/validation';
import { StudentAptitudeReport } from './StudentAptitudeReport';

interface StepReviewSubmitProps {
  draft: SurveyDraft;
  validation: SurveyValidationResult;
  isSubmitting: boolean;
  submitOutcome: SubmitOutcome | null;
  submitError: string | null;
  onJumpToStep: (step: number, subTab?: NeedsSubTabId) => void;
  onSubmit: () => void;
  onStartNew: () => void;
  onGoDashboard: () => void;
}

export function StepReviewSubmit({
  draft,
  validation,
  isSubmitting,
  submitOutcome,
  submitError,
  onJumpToStep,
  onSubmit,
  onStartNew,
  onGoDashboard,
}: StepReviewSubmitProps) {
  const [copiedRef, setCopiedRef] = useState(false);

  if (submitOutcome) {
    const { submission, savedToCloud } = submitOutcome;
    const handleCopyCode = async () => {
      try {
        await navigator.clipboard.writeText(submission.referenceCode);
        setCopiedRef(true);
        setTimeout(() => setCopiedRef(false), 2000);
      } catch {
        setCopiedRef(false);
      }
    };

    return (
      <div className="space-y-6">
        {/* Compact Success & Reference Banner */}
        <div className="no-print bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0D9488] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-heading text-2xl font-semibold text-[#0B1F3A]">
                ส่งแบบประเมินเรียบร้อยแล้ว
              </h2>
              <p className="text-sm text-[#64748B] mt-0.5 leading-relaxed">
                ขอบคุณนักเรียนที่ร่วมสะท้อนความคิดเห็น ด้านล่างนี้คือผลการวิเคราะห์ความถนัดทางสังคมศาสตร์ส่วนบุคคลของคุณ
              </p>
            </div>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
              <div>
                <span className="text-[#64748B] block">รหัสอ้างอิง</span>
                <span className="font-mono text-sm font-bold text-[#0B1F3A] tabular-nums">
                  {submission.referenceCode}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">รหัสจับคู่ (Pre/Post)</span>
                <span className="font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums">
                  {submission.pairKey}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">รอบการประเมิน</span>
                <span className="font-medium text-[#0F172A]">
                  {submission.round === 'pre' ? 'ก่อนรับข้อมูลแนะแนว' : 'หลังรับข้อมูลแนะแนว'}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">สถานะการบันทึก</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#0D9488]">
                  {savedToCloud ? (
                    <>
                      <Cloud className="w-3.5 h-3.5" />
                      บันทึกคลาวด์สำเร็จ
                    </>
                  ) : (
                    <>
                      <HardDrive className="w-3.5 h-3.5" />
                      บันทึกในเครื่องนี้แล้ว
                    </>
                  )}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                copiedRef
                  ? 'bg-[#0D9488] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#334155] hover:bg-[#EFF6FF]'
              }`}
            >
              {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedRef ? 'คัดลอกแล้ว' : 'คัดลอกรหัส'}
            </button>
          </div>
        </div>

        {/* Visual Student Aptitude Report (Charts & % Gauge) */}
        <StudentAptitudeReport submission={submission} />

        {/* Bottom Actions */}
        <div className="no-print flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onStartNew}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1D4ED8] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] cursor-pointer transition-colors"
          >
            <FilePlus2 className="w-4 h-4" />
            ทำแบบประเมินรอบใหม่
          </button>
          <button
            type="button"
            onClick={onGoDashboard}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-[#E2E8F0] bg-white text-[#334155] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#F8FAFC] cursor-pointer transition-colors"
          >
            <BarChart3 className="w-4 h-4" />
            แดชบอร์ดครู / ผู้บริหาร
          </button>
        </div>
      </div>
    );
  }

  const pairKey =
    draft.part1.gradeLevel && draft.part1.classroom && draft.part1.studentNumber
      ? buildPairKey(draft.part1.gradeLevel, draft.part1.classroom, draft.part1.studentNumber)
      : '—';

  const summaryRows = [0, 1, 2, 3, 4, 5].map((step) => {
    const info = validation.steps[step];
    const firstSubTab = info.missingItems.find((m) => m.subTabId)?.subTabId;
    let detail = `ตอบครบ ${info.completed} / ${info.total} รายการ`;
    if (step === 0 && info.isComplete) {
      detail = `ยินยอมแล้ว · ${draft.round === 'pre' ? 'ก่อนรับข้อมูลแนะแนว' : 'หลังรับข้อมูลแนะแนว'} · ${draft.submittedDate}`;
    } else if (step === 1 && info.isComplete) {
      detail = `ตอบครบ ${info.completed}/${info.total} · ${draft.part1.gradeLevel} ห้อง ${draft.part1.classroom} เลขที่ ${draft.part1.studentNumber} (Pair Key: ${pairKey})`;
    }
    return {
      step,
      label: info.label,
      detail,
      ok: info.isComplete,
      missingCount: info.missingCount,
      missingItems: info.missingItems,
      firstSubTab,
    };
  });

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] mb-1">ขั้นตอนสุดท้าย</p>
            <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#0B1F3A]">
              ตรวจสอบความครบถ้วนก่อนส่งแบบประเมิน
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              ต้องตอบคำถามให้ครบทุกข้อก่อนส่ง เมื่อส่งเรียบร้อยแล้วระบบจะแสดงกราฟวิเคราะห์ความถนัดสายสังคมศาสตร์ของคุณทันที
            </p>
          </div>
          <div className="shrink-0 text-right">
            <span className="text-xs text-[#64748B] block">ความคืบหน้ารวม</span>
            <span
              className={`font-heading text-xl font-semibold tabular-nums ${
                validation.isComplete ? 'text-[#0D9488]' : 'text-[#D97706]'
              }`}
            >
              {validation.totalCompleted} / {validation.totalRequired}
            </span>
          </div>
        </div>

        <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden">
          {summaryRows.map((row) => (
            <div key={row.step} className="p-4 bg-white space-y-2.5">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        row.ok ? 'bg-[#0D9488]' : 'bg-[#DC2626]'
                      }`}
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold text-[#0F172A] truncate">{row.label}</p>
                    {!row.ok && (
                      <span className="text-[11px] font-semibold text-[#DC2626] bg-[#FEF2F2] px-2 py-0.5 rounded-md tabular-nums shrink-0">
                        ขาด {row.missingCount} ข้อ
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5 pl-4 tabular-nums">{row.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToStep(row.step, row.firstSubTab)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                    row.ok
                      ? 'border-[#E2E8F0] text-[#334155] hover:border-[#BFDBFE] hover:text-[#1D4ED8]'
                      : 'border-[#FCD34D] bg-[#FFFBEB] text-[#B45309] hover:bg-[#FEF3C7]'
                  }`}
                >
                  {row.ok ? <Edit3 className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                  {row.ok ? 'แก้ไข' : 'ไปตอบข้อที่ขาด'}
                </button>
              </div>

              {!row.ok && row.missingItems.length > 0 && (
                <div className="pl-4 flex flex-wrap gap-1.5">
                  {row.missingItems.slice(0, 8).map((m, idx) => (
                    <button
                      key={`${m.code}-${idx}`}
                      type="button"
                      onClick={() => onJumpToStep(m.step, m.subTabId)}
                      className="text-[11px] px-2 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer tabular-nums"
                    >
                      {m.code}: {m.label}
                    </button>
                  ))}
                  {row.missingItems.length > 8 && (
                    <span className="text-[11px] text-[#64748B] py-0.5 px-1 tabular-nums">
                      และอีก {row.missingItems.length - 8} ข้อ...
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {!validation.isComplete && (
          <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] flex items-start gap-2.5 text-sm text-[#92400E]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#D97706]" />
            <span>
              ยังเหลือคำถามที่ยังไม่ได้ตอบทั้งหมด <strong className="tabular-nums">{validation.totalMissing} ข้อ</strong> กรุณากดปุ่ม “ไปตอบข้อที่ขาด” เพื่อกลับไปเติมคำตอบให้ครบ (ระบบบันทึกคำตอบเดิมไว้ให้อัตโนมัติ)
            </span>
          </div>
        )}

        {submitError && (
          <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#DC2626]">
            {submitError}
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
          <button
            type="button"
            disabled={!validation.isComplete || isSubmitting}
            onClick={onSubmit}
            className={`w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-xl font-medium text-sm inline-flex items-center justify-center gap-2 transition-all ${
              !validation.isComplete || isSubmitting
                ? 'bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                : 'bg-[#0D9488] text-white hover:bg-[#0F766E] cursor-pointer shadow-xs'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                กำลังประมวลผลความถนัดและบันทึกข้อมูล...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                ยืนยันส่งแบบประเมินและดูผลความถนัด
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
