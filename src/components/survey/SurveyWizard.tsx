import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { SURVEY_STEPS } from '../../data/surveySchema';
import {
  clearSurveyDraft,
  createEmptyDraft,
  loadSurveyDraft,
  saveSurveyDraft,
  submitSurveyDraft,
  type SubmitOutcome,
} from '../../services/storage';
import { validateSurveyDraft } from '../../utils/validation';
import type { CourseRating, DIRating, NeedsSubTabId, SurveyDraft } from '../../types/survey';
import { StepWelcome } from './StepWelcome';
import { StepPart1 } from './StepPart1';
import { StepPart2Courses } from './StepPart2Courses';
import { StepPart3Needs } from './StepPart3Needs';
import { StepPart4Readiness } from './StepPart4Readiness';
import { StepPart5Interest } from './StepPart5Interest';
import { StepReviewSubmit } from './StepReviewSubmit';

interface SurveyWizardProps {
  onSubmitted: (outcome: SubmitOutcome) => void;
  onGoDashboard: () => void;
}

export function SurveyWizard({ onSubmitted, onGoDashboard }: SurveyWizardProps) {
  const [draft, setDraft] = useState<SurveyDraft>(() => loadSurveyDraft() || createEmptyDraft());
  const [hasSavedDraft, setHasSavedDraft] = useState<boolean>(() => Boolean(loadSurveyDraft()));
  const [savedIndicator, setSavedIndicator] = useState<'idle' | 'saved'>('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitOutcome, setSubmitOutcome] = useState<SubmitOutcome | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [highlightMissing, setHighlightMissing] = useState(false);
  const [focusSubTab, setFocusSubTab] = useState<NeedsSubTabId | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const validation = useMemo(() => validateSurveyDraft(draft), [draft]);

  useEffect(() => {
    if (submitOutcome) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      saveSurveyDraft(draft);
      setHasSavedDraft(true);
      setSavedIndicator('saved');
    }, 350);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [draft, submitOutcome]);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const goToStep = (nextStep: number, options?: { subTab?: NeedsSubTabId; showMissing?: boolean }) => {
    if (!draft.consented && nextStep > 0) return;
    if (options?.subTab) {
      setFocusSubTab(options.subTab);
    }
    if (typeof options?.showMissing === 'boolean') {
      setHighlightMissing(options.showMissing);
    }
    setDraft((prev) => ({ ...prev, currentStep: nextStep }));
    scrollTop();
  };

  const handleNext = () => {
    if (draft.currentStep === 0 && !draft.consented) {
      return;
    }
    // Allow moving forward and back freely so students can answer in any order,
    // while keeping required validation strictly enforced at final submission.
    goToStep(Math.min(6, draft.currentStep + 1));
  };

  const handleBack = () => {
    goToStep(Math.max(0, draft.currentStep - 1));
  };

  const handleClearDraft = () => {
    clearSurveyDraft();
    setDraft(createEmptyDraft());
    setHasSavedDraft(false);
    setSubmitOutcome(null);
    setSubmitError(null);
    setHighlightMissing(false);
    setFocusSubTab(null);
    scrollTop();
  };

  const handleCourseChange = (courseId: string, rating: CourseRating) => {
    setDraft((prev) => ({
      ...prev,
      part2Courses: { ...prev.part2Courses, [courseId]: rating },
    }));
  };

  const handleNeedsChange = (itemId: string, rating: DIRating) => {
    setDraft((prev) => ({
      ...prev,
      part3Needs: { ...prev.part3Needs, [itemId]: rating },
    }));
  };

  const handleSubmit = async () => {
    if (!validation.isComplete) {
      setHighlightMissing(true);
      setSubmitError(
        `กรุณาตอบคำถามให้ครบทุกข้อก่อนส่ง (ยังเหลืออีก ${validation.totalMissing} ข้อ สามารถกดย้อนกลับไป-กลับมาตอบได้ทุกตอน)`,
      );
      scrollTop();
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const outcome = await submitSurveyDraft(draft);
      setSubmitOutcome(outcome);
      setHasSavedDraft(false);
      onSubmitted(outcome);
      scrollTop();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'เกิดข้อผิดพลาดระหว่างส่งแบบประเมิน กรุณาลองใหม่อีกครั้ง',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const progressPct = submitOutcome
    ? 100
    : Math.round((validation.totalCompleted / Math.max(1, validation.totalRequired)) * 100);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {!submitOutcome && draft.currentStep > 0 && (
        <div className="no-print bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#0B1F3A] tabular-nums">
              ขั้นตอนที่ {draft.currentStep + 1} / {SURVEY_STEPS.length}:{' '}
              <span className="text-[#1D4ED8]">{SURVEY_STEPS[draft.currentStep].title}</span>
            </span>
            <span className="inline-flex items-center gap-2 text-[#64748B] tabular-nums">
              {savedIndicator === 'saved' && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[#0D9488]">
                  <Save className="w-3 h-3" />
                  บันทึกร่างอัตโนมัติแล้ว
                </span>
              )}
              <span className="font-semibold text-[#0B1F3A]">
                ตอบแล้ว {validation.totalCompleted}/{validation.totalRequired} ({progressPct}%)
              </span>
            </span>
          </div>

          <div className="h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                validation.isComplete ? 'bg-[#0D9488]' : 'bg-[#1D4ED8]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Clickable Free Navigation Stepper (Desktop + Mobile Horizontal Scroll) */}
          <div className="flex md:grid md:grid-cols-7 gap-1.5 overflow-x-auto no-scrollbar pt-1">
            {SURVEY_STEPS.map((step) => {
              const active = step.index === draft.currentStep;
              const stepInfo = validation.steps[step.index];
              const isDone = step.index === 6 ? validation.isComplete : Boolean(stepInfo?.isComplete);
              const missingCount = stepInfo?.missingCount ?? 0;

              return (
                <button
                  key={step.index}
                  type="button"
                  disabled={!draft.consented && step.index > 0}
                  onClick={() => goToStep(step.index)}
                  className={`shrink-0 md:shrink text-left text-[11px] px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8] font-semibold'
                      : isDone
                        ? 'bg-[#F0FDFA]/70 border-[#99F6E4] text-[#0D9488] hover:bg-[#F0FDFA]'
                        : highlightMissing && step.index < 6 && missingCount > 0
                          ? 'bg-[#FFFBEB] border-[#FCD34D] text-[#B45309] hover:bg-[#FEF3C7]'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-[#EFF6FF]/60 hover:border-[#BFDBFE]'
                  }`}
                >
                  <span className="truncate">
                    {step.index + 1}. {step.shortLabel}
                  </span>
                  {step.index < 6 &&
                    (isDone ? (
                      <CheckCircle2 className="w-3 h-3 shrink-0 text-[#0D9488]" />
                    ) : missingCount > 0 ? (
                      <span className="text-[10px] font-bold tabular-nums px-1 rounded bg-white/80 text-[#B45309]">
                        -{missingCount}
                      </span>
                    ) : null)}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#64748B] flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
            <span>
              กรุณาตอบให้ครบทุกข้อก่อนกดส่ง โดยสามารถคลิกแถบขั้นตอนด้านบนเพื่อกลับไป–กลับมาตอบหรือแก้ไขได้ตลอดเวลา
            </span>
          </p>
        </div>
      )}

      {draft.currentStep === 0 && (
        <StepWelcome
          draft={draft}
          hasSavedDraft={hasSavedDraft}
          onUpdate={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
          onNext={handleNext}
          onClearDraft={handleClearDraft}
        />
      )}

      {draft.currentStep === 1 && (
        <StepPart1
          data={draft.part1}
          highlightMissing={highlightMissing}
          onChange={(patch) => {
            setSubmitError(null);
            setDraft((prev) => ({ ...prev, part1: { ...prev.part1, ...patch } }));
          }}
        />
      )}

      {draft.currentStep === 2 && (
        <StepPart2Courses
          ratings={draft.part2Courses}
          extraCourses={draft.part2ExtraCourses}
          highlightMissing={highlightMissing}
          missingCourseIds={validation.part2MissingCourseIds}
          onChange={handleCourseChange}
          onExtraChange={(part2ExtraCourses) =>
            setDraft((prev) => ({ ...prev, part2ExtraCourses }))
          }
        />
      )}

      {draft.currentStep === 3 && (
        <StepPart3Needs
          ratings={draft.part3Needs}
          extras={draft.part3Extras}
          highlightMissing={highlightMissing}
          missingByTab={validation.part3MissingByTab}
          initialSubTab={focusSubTab}
          onChange={handleNeedsChange}
          onExtrasChange={(patch) =>
            setDraft((prev) => ({ ...prev, part3Extras: { ...prev.part3Extras, ...patch } }))
          }
        />
      )}

      {draft.currentStep === 4 && (
        <StepPart4Readiness
          data={draft.part4Readiness}
          highlightMissing={highlightMissing}
          onChange={(patch) =>
            setDraft((prev) => ({
              ...prev,
              part4Readiness: { ...prev.part4Readiness, ...patch },
            }))
          }
        />
      )}

      {draft.currentStep === 5 && (
        <StepPart5Interest
          data={draft.part5Interest}
          highlightMissing={highlightMissing}
          onChange={(patch) =>
            setDraft((prev) => ({
              ...prev,
              part5Interest: { ...prev.part5Interest, ...patch },
            }))
          }
        />
      )}

      {draft.currentStep === 6 && (
        <StepReviewSubmit
          draft={draft}
          validation={validation}
          isSubmitting={isSubmitting}
          submitOutcome={submitOutcome}
          submitError={submitError}
          onJumpToStep={(step, subTab) =>
            goToStep(step, { subTab, showMissing: true })
          }
          onSubmit={handleSubmit}
          onStartNew={handleClearDraft}
          onGoDashboard={onGoDashboard}
        />
      )}

      {!submitOutcome && draft.currentStep > 0 && (
        <div className="no-print bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            ย้อนกลับ
          </button>

          {draft.currentStep < 6 && (
            <div className="flex items-center gap-2 ml-auto">
              {validation.steps[draft.currentStep]?.missingCount > 0 && (
                <span className="hidden sm:inline text-xs font-medium text-[#B45309] tabular-nums">
                  หน้านี้ยังเหลือ {validation.steps[draft.currentStep].missingCount} ข้อ
                </span>
              )}
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] inline-flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
              >
                {draft.currentStep === 5 ? 'ไปหน้าตรวจสอบและส่ง' : 'บันทึกและไปหน้าถัดไป'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
