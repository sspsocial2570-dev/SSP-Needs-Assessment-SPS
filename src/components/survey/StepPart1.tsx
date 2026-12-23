import { KeyRound, Info, Check, AlertCircle } from 'lucide-react';
import {
  ALL_CAREER_OPTIONS,
  DECISION_MAKER_OPTIONS,
  DISLIKED_STRAND_REASONS_OPTIONS,
  FAMILY_OCCUPATION_OPTIONS,
  FAVORITE_STRAND_REASONS_OPTIONS,
  FAVORITE_SUBJECT_OPTIONS,
  FUTURE_CAREER_GROUPS,
  GENDER_OPTIONS,
  GPA_OPTIONS,
  GRADE_LEVEL_OPTIONS,
  LEARNING_PROBLEMS_OPTIONS,
  PART1_QUESTIONS,
  SOCIAL_STRAND_OPTIONS,
  buildPairKey,
  isLowerSecondary,
  isUpperSecondary,
} from '../../data/surveySchema';
import type { GradeLevel, Part1Data, SurveyOption, SurveyQuestionDef } from '../../types/survey';
import { MultiChoiceGroup, SingleChoiceGroup } from './QuestionControls';

interface StepPart1Props {
  data: Part1Data;
  onChange: (patch: Partial<Part1Data>) => void;
  validationError?: string | null;
  highlightMissing?: boolean;
}

export function StepPart1({ data, onChange, validationError, highlightMissing }: StepPart1Props) {
  const showLower = data.gradeLevel ? isLowerSecondary(data.gradeLevel) : false;
  const showUpper = data.gradeLevel ? isUpperSecondary(data.gradeLevel) : false;
  const pairKey =
    data.gradeLevel && data.classroom && data.studentNumber
      ? buildPairKey(data.gradeLevel, data.classroom, data.studentNumber)
      : null;

  const renderDynamicQuestion = (
    q: SurveyQuestionDef,
    value: string | string[],
    otherValue: string,
    onValChange: (v: string | string[]) => void,
    onOther: (s: string) => void,
    columns: 1 | 2 = 2,
  ) => (
    <div key={q.id} className="space-y-3 pt-6 border-t border-[#E2E8F0]">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[15px] font-semibold text-[#0F172A] leading-snug">
          <span className="text-[#1D4ED8] tabular-nums mr-2">{q.code}</span>
          {q.title}
        </h3>
        {q.hint && <span className="text-xs text-[#64748B]">{q.hint}</span>}
      </div>
      {q.type === 'single' ? (
        <SingleChoiceGroup
          name={q.id}
          options={q.options || []}
          value={value as string}
          onChange={(v) => onValChange(v)}
          otherValue={otherValue}
          onOtherChange={onOther}
          columns={columns}
        />
      ) : (
        <MultiChoiceGroup
          options={q.options || []}
          values={value as string[]}
          onChange={(v) => onValChange(v)}
          maxSelect={q.maxSelect}
          otherValue={otherValue}
          onOtherChange={onOther}
          columns={columns}
        />
      )}
    </div>
  );

  // Career picker (1.4.4) with 9 exact grouped headings + max 3 + exclusive options
  const careerHasExclusive = data.futureCareers.some(
    (id) => ALL_CAREER_OPTIONS.find((o) => o.id === id)?.exclusive,
  );
  const careerReachedLimit = data.futureCareers.length >= 3 && !careerHasExclusive;

  const toggleCareer = (opt: SurveyOption) => {
    const selected = data.futureCareers.includes(opt.id);
    if (selected) {
      onChange({ futureCareers: data.futureCareers.filter((id) => id !== opt.id) });
      return;
    }
    if (opt.exclusive) {
      onChange({ futureCareers: [opt.id] });
      return;
    }
    const clean = data.futureCareers.filter(
      (id) => !ALL_CAREER_OPTIONS.find((o) => o.id === id)?.exclusive,
    );
    if (clean.length >= 3) return;
    onChange({ futureCareers: [...clean, opt.id] });
  };

  return (
    <div className="space-y-6">
      {/* 1.1 Basic Info */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-medium text-[#1D4ED8] mb-1">ตอนที่ 1 จาก 5</p>
          <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#0B1F3A]">
            ข้อมูลทั่วไป บริบทครอบครัว ระดับการตัดสินใจ ทัศนคติ และเป้าหมาย
          </h2>
          <p className="text-sm text-[#64748B] mt-1">
            กรุณาตอบให้ครบทุกข้อก่อนกดส่งแบบประเมิน (สามารถย้อนกลับไป–กลับมาแก้ไขได้ทุกเมื่อ)
          </p>
        </div>

        {(validationError || highlightMissing) && (
          <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] text-xs sm:text-sm text-[#92400E] font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#D97706]" />
            <span>
              {validationError ||
                'กรุณาตรวจสอบข้อคำถามในตอนที่ 1 ที่ยังไม่ได้ตอบ (โดยเฉพาะระดับชั้น ห้อง เลขที่ 1.1.2–1.4)'}
            </span>
          </div>
        )}

        <section className="space-y-6 pt-2">
          <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">
            1.1 ข้อมูลพื้นฐานของผู้ตอบแบบสอบถาม
          </h3>

          {/* 1.1.1 Grade Level + Room + Number */}
          <div className="space-y-4">
            <label className="block text-[15px] font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8] tabular-nums mr-2">1.1.1</span>
              ระดับชั้นของนักเรียน (เลือก 1 ข้อ) <span className="text-[#DC2626]">*</span>
            </label>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-[#64748B] mb-2">
                  นักเรียนชั้นศึกษาตอนต้น (กลุ่มเป้าหมายหลักในการเข้าศึกษาต่อ ม.4)
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {GRADE_LEVEL_OPTIONS.filter((g) => g.group === 'lower').map((g) => {
                    const selected = data.gradeLevel === g.value;
                    return (
                      <button
                        key={g.value}
                        type="button"
                        onClick={() => onChange({ gradeLevel: g.value as GradeLevel })}
                        className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0B1F3A] font-semibold'
                            : 'bg-white border-[#E2E8F0] text-[#334155] hover:border-[#BFDBFE]'
                        }`}
                      >
                        <span className="block text-sm font-semibold">{g.value}</span>
                        <span className="hidden sm:block text-[11px] font-normal text-[#64748B]">
                          {g.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs text-[#64748B] mb-2">
                  นักเรียนชั้นศึกษาตอนปลาย (กลุ่มสะท้อนประสบการณ์การเรียนทางสังคมศึกษา)
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {GRADE_LEVEL_OPTIONS.filter((g) => g.group === 'upper').map((g) => {
                    const selected = data.gradeLevel === g.value;
                    return (
                      <button
                        key={g.value}
                        type="button"
                        onClick={() => onChange({ gradeLevel: g.value as GradeLevel })}
                        className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0B1F3A] font-semibold'
                            : 'bg-white border-[#E2E8F0] text-[#334155] hover:border-[#BFDBFE]'
                        }`}
                      >
                        <span className="block text-sm font-semibold">{g.value}</span>
                        <span className="hidden sm:block text-[11px] font-normal text-[#64748B]">
                          {g.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label htmlFor="classroom" className="block text-sm font-medium text-[#0F172A]">
                  ระบุห้องเรียน (เช่น 1/1) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="classroom"
                  type="text"
                  value={data.classroom}
                  onChange={(e) => onChange({ classroom: e.target.value })}
                  placeholder="เช่น 1/1"
                  maxLength={20}
                  className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-white text-sm text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="studentNumber" className="block text-sm font-medium text-[#0F172A]">
                  เลขที่ (เพื่อจับคู่คำตอบก่อน–หลัง โดยไม่ระบุชื่อ) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="studentNumber"
                  type="text"
                  inputMode="numeric"
                  value={data.studentNumber}
                  onChange={(e) => onChange({ studentNumber: e.target.value.replace(/[^0-9]/g, '') })}
                  placeholder="เช่น 12"
                  maxLength={4}
                  className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-white text-sm text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
              </div>
            </div>

            {pairKey && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#0B1F3A]">
                <KeyRound className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>รหัสจับคู่ไม่ระบุตัวตน (Pair Key):</span>
                <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">{pairKey}</span>
              </div>
            )}
          </div>

          {/* 1.1.2 */}
          <div className="space-y-3 pt-6 border-t border-[#E2E8F0]">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8] tabular-nums mr-2">1.1.2</span>เพศ
            </h3>
            <SingleChoiceGroup
              name="gender"
              options={GENDER_OPTIONS}
              value={data.gender}
              onChange={(gender) => onChange({ gender })}
              columns={3}
            />
          </div>

          {/* 1.1.3 */}
          <div className="space-y-3 pt-6 border-t border-[#E2E8F0]">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8] tabular-nums mr-2">1.1.3</span>
              ผลการเรียนปัจจุบัน เกรดเฉลี่ยสะสมรวม (GPAX)
            </h3>
            <SingleChoiceGroup
              name="gpax"
              options={GPA_OPTIONS}
              value={data.gpax}
              onChange={(gpax) => onChange({ gpax })}
              columns={2}
            />
          </div>

          {/* 1.1.4 */}
          <div className="space-y-3 pt-6 border-t border-[#E2E8F0]">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8] tabular-nums mr-2">1.1.4</span>
              ผลการเรียนปัจจุบัน เกรดเฉลี่ยกลุ่มสาระการเรียนรู้สังคมศึกษา ศาสนาและวัฒนธรรม
            </h3>
            <SingleChoiceGroup
              name="socialGpa"
              options={GPA_OPTIONS}
              value={data.socialGpa}
              onChange={(socialGpa) => onChange({ socialGpa })}
              columns={2}
            />
          </div>
        </section>
      </div>

      {/* 1.2 Family Context */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">
          1.2 ข้อมูลบริบทครอบครัว
        </h3>

        <div className="space-y-3">
          <h4 className="text-[15px] font-semibold text-[#0F172A]">
            <span className="text-[#1D4ED8] tabular-nums mr-2">1.2.1</span>
            อาชีพหลักของครอบครัว ผู้ปกครอง (เลือก 1 ข้อ)
          </h4>
          <SingleChoiceGroup
            name="familyOccupation"
            options={FAMILY_OCCUPATION_OPTIONS}
            value={data.familyOccupation}
            onChange={(familyOccupation) => onChange({ familyOccupation })}
            otherValue={data.familyOccupationOther}
            onOtherChange={(familyOccupationOther) => onChange({ familyOccupationOther })}
          />
        </div>

        <div className="space-y-3 pt-6 border-t border-[#E2E8F0]">
          <h4 className="text-[15px] font-semibold text-[#0F172A]">
            <span className="text-[#1D4ED8] tabular-nums mr-2">1.2.2</span>
            ผู้ที่มีส่วนตัดสินใจเรื่องการเลือกแผนการเรียนของนักเรียนมากที่สุด (เลือก 1 ข้อ)
          </h4>
          <SingleChoiceGroup
            name="decisionMaker"
            options={DECISION_MAKER_OPTIONS}
            value={data.decisionMaker}
            onChange={(decisionMaker) => onChange({ decisionMaker })}
          />
        </div>
      </div>

      {/* 1.3 Attitudes & Strands */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">
          1.3 ทัศนคติและความคิดเห็นต่อการจัดการเรียนรู้วิชาสังคมศึกษาในปัจจุบัน
        </h3>

        {/* 1.3.1 */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-[15px] font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8] tabular-nums mr-2">1.3.1</span>
              กลุ่มสาระการเรียนรู้ที่ชอบและเรียนรู้ได้ดีที่สุด
            </h4>
            <span className="text-xs text-[#64748B]">เลือกได้มากกว่า 1 ข้อ</span>
          </div>
          <MultiChoiceGroup
            options={FAVORITE_SUBJECT_OPTIONS}
            values={data.favoriteSubjects}
            onChange={(favoriteSubjects) => onChange({ favoriteSubjects })}
          />
        </div>

        {/* 1.3.2 Favorite Strands + Reasons */}
        <div className="space-y-4 pt-6 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-[15px] font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8] tabular-nums mr-2">1.3.2</span>
              สาระวิชาในกลุ่มสังคมศึกษาที่นักเรียน ชอบเรียนมากที่สุด
            </h4>
            <span className="text-xs text-[#64748B]">เลือกได้มากกว่า 1 ข้อ</span>
          </div>
          <MultiChoiceGroup
            options={SOCIAL_STRAND_OPTIONS}
            values={data.favoriteStrands}
            onChange={(favoriteStrands) => onChange({ favoriteStrands })}
            columns={1}
          />
          <div className="pt-2 space-y-2.5">
            <p className="text-sm font-medium text-[#334155]">สาเหตุที่ชอบ (เลือกได้มากกว่า 1 ข้อ)</p>
            <MultiChoiceGroup
              options={FAVORITE_STRAND_REASONS_OPTIONS}
              values={data.favoriteStrandReasons}
              onChange={(favoriteStrandReasons) => onChange({ favoriteStrandReasons })}
              otherValue={data.favoriteStrandReasonsOther}
              onOtherChange={(favoriteStrandReasonsOther) => onChange({ favoriteStrandReasonsOther })}
              columns={1}
            />
          </div>
        </div>

        {/* 1.3.3 Disliked Strands + Reasons */}
        <div className="space-y-4 pt-6 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-[15px] font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8] tabular-nums mr-2">1.3.3</span>
              สาระวิชาในกลุ่มสังคมศึกษาที่นักเรียนไม่ชอบเรียนมากที่สุด
            </h4>
            <span className="text-xs text-[#64748B]">เลือกได้มากกว่า 1 ข้อ</span>
          </div>
          <MultiChoiceGroup
            options={SOCIAL_STRAND_OPTIONS}
            values={data.dislikedStrands}
            onChange={(dislikedStrands) => onChange({ dislikedStrands })}
            columns={1}
          />
          <div className="pt-2 space-y-2.5">
            <p className="text-sm font-medium text-[#334155]">สาเหตุที่ไม่ชอบ (เลือกได้มากกว่า 1 ข้อ)</p>
            <MultiChoiceGroup
              options={DISLIKED_STRAND_REASONS_OPTIONS}
              values={data.dislikedStrandReasons}
              onChange={(dislikedStrandReasons) => onChange({ dislikedStrandReasons })}
              otherValue={data.dislikedStrandReasonsOther}
              onOtherChange={(dislikedStrandReasonsOther) => onChange({ dislikedStrandReasonsOther })}
              columns={1}
            />
          </div>
        </div>

        {/* 1.3.4 Learning Problems */}
        <div className="space-y-3 pt-6 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-[15px] font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8] tabular-nums mr-2">1.3.4</span>
              สภาพปัญหาการเรียนการสอนสังคมศึกษาที่พบในชั้นเรียน
            </h4>
            <span className="text-xs text-[#64748B]">เลือกได้มากกว่า 1 ข้อ</span>
          </div>
          <MultiChoiceGroup
            options={LEARNING_PROBLEMS_OPTIONS}
            values={data.learningProblems}
            onChange={(learningProblems) => onChange({ learningProblems })}
            otherValue={data.learningProblemsOther}
            onOtherChange={(learningProblemsOther) => onChange({ learningProblemsOther })}
            columns={1}
          />
        </div>
      </div>

      {/* 1.4 Goals & Career Targets */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">
            1.4 เป้าหมายการศึกษาต่อและการประกอบอาชีพ
          </h3>
          {!data.gradeLevel && (
            <p className="inline-flex items-center gap-1.5 text-xs text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1.5 rounded-lg mt-2">
              <Info className="w-3.5 h-3.5 shrink-0" />
              เลือกระดับชั้นด้านบนเพื่อแสดงข้อคำถามเฉพาะกลุ่ม ม.ต้น (1.4.1, 1.4.9, 1.4.10) หรือ ม.ปลาย (1.4.2, 1.4.11, 1.4.12)
            </p>
          )}
        </div>

        {/* 1.4.1 Lower Secondary ONLY */}
        {showLower &&
          renderDynamicQuestion(
            PART1_QUESTIONS.m3GoalAfterGrad,
            data.m3GoalAfterGrad,
            data.m3GoalAfterGradOther,
            (v) => onChange({ m3GoalAfterGrad: v as string }),
            (s) => onChange({ m3GoalAfterGradOther: s }),
          )}

        {/* 1.4.2 Upper Secondary ONLY */}
        {showUpper &&
          renderDynamicQuestion(
            PART1_QUESTIONS.m6GoalAfterGrad,
            data.m6GoalAfterGrad,
            data.m6GoalAfterGradOther,
            (v) => onChange({ m6GoalAfterGrad: v as string }),
            (s) => onChange({ m6GoalAfterGradOther: s }),
          )}

        {/* 1.4.3 Career Groups */}
        {renderDynamicQuestion(
          PART1_QUESTIONS.careerGroups,
          data.careerGroups,
          data.careerGroupsOther,
          (v) => onChange({ careerGroups: v as string[] }),
          (s) => onChange({ careerGroupsOther: s }),
          1,
        )}

        {/* 1.4.4 Grouped Future Careers (9 domains + Other, max 3) */}
        <div className="space-y-4 pt-6 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[#0F172A] leading-snug">
              <span className="text-[#1D4ED8] tabular-nums mr-2">1.4.4</span>
              เป้าหมายอาชีพทางสังคมศาสตร์ในอนาคต
            </h3>
            <span className="text-xs text-[#64748B]">เลือกไม่เกิน 3 ข้อ</span>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <span
              className={`font-medium tabular-nums ${
                careerReachedLimit ? 'text-[#D97706]' : 'text-[#64748B]'
              }`}
            >
              เลือกแล้ว {data.futureCareers.length} / 3 ข้อ
            </span>
            {careerReachedLimit && (
              <span className="inline-flex items-center gap-1 text-[#D97706] font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                ครบโควตา 3 ข้อแล้ว (กดซ้ำเพื่อเปลี่ยน)
              </span>
            )}
          </div>

          <div className="space-y-5">
            {FUTURE_CAREER_GROUPS.map((group) => (
              <div key={group.groupTitle} className="space-y-2">
                <h4 className="text-xs sm:text-sm font-semibold text-[#0F2A56] bg-[#F8FAFC] px-3 py-1.5 rounded-lg border border-[#E2E8F0]">
                  {group.groupTitle}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group.options.map((opt) => {
                    const selected = data.futureCareers.includes(opt.id);
                    const disabledByLimit = !selected && !opt.exclusive && careerReachedLimit;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={disabledByLimit}
                        onClick={() => toggleCareer(opt)}
                        className={`min-h-[44px] w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-start gap-2.5 ${
                          selected
                            ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0B1F3A] cursor-pointer'
                            : disabledByLimit
                              ? 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed opacity-70'
                              : 'bg-white border-[#E2E8F0] text-[#334155] hover:border-[#BFDBFE] cursor-pointer'
                        }`}
                        aria-pressed={selected}
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded-md border shrink-0 flex items-center justify-center ${
                            selected
                              ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                              : 'border-[#94A3B8] bg-white'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span className="text-xs sm:text-sm leading-snug">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {data.futureCareers.includes('อาชีพอื่น') && (
            <input
              type="text"
              value={data.futureCareersOther}
              onChange={(e) => onChange({ futureCareersOther: e.target.value })}
              placeholder="โปรดระบุอาชีพอื่นที่สนใจ..."
              className="w-full px-4 py-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/40 text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
              maxLength={200}
            />
          )}
        </div>

        {/* 1.4.5 Target Faculty */}
        {renderDynamicQuestion(
          PART1_QUESTIONS.targetFaculty,
          data.targetFaculty,
          data.targetFacultyOther,
          (v) => onChange({ targetFaculty: v as string[] }),
          (s) => onChange({ targetFacultyOther: s }),
          1,
        )}

        {/* 1.4.6 Admission Channel */}
        {renderDynamicQuestion(
          PART1_QUESTIONS.admissionChannel,
          data.admissionChannel,
          '',
          (v) => onChange({ admissionChannel: v as string[] }),
          () => {},
        )}

        {/* 1.4.7 Selection Factors */}
        {renderDynamicQuestion(
          PART1_QUESTIONS.selectionFactors,
          data.selectionFactors,
          data.selectionFactorsOther,
          (v) => onChange({ selectionFactors: v as string[] }),
          (s) => onChange({ selectionFactorsOther: s }),
        )}

        {/* 1.4.8 Concerns */}
        {renderDynamicQuestion(
          PART1_QUESTIONS.programConcerns,
          data.programConcerns,
          data.programConcernsOther,
          (v) => onChange({ programConcerns: v as string[] }),
          (s) => onChange({ programConcernsOther: s }),
          1,
        )}

        {/* 1.4.9 & 1.4.10 Lower Secondary ONLY */}
        {showLower && (
          <>
            {renderDynamicQuestion(
              PART1_QUESTIONS.m3TrackInterest,
              data.m3TrackInterest,
              '',
              (v) => onChange({ m3TrackInterest: v as string }),
              () => {},
            )}
            <div className="space-y-2">
              <label htmlFor="m3InterestReason" className="block text-sm font-medium text-[#334155]">
                เหตุผลสำคัญที่สุด (สำหรับข้อ 1.4.9)
              </label>
              <input
                id="m3InterestReason"
                type="text"
                value={data.m3TrackInterestReason}
                onChange={(e) => onChange({ m3TrackInterestReason: e.target.value })}
                placeholder="ระบุเหตุผลสำคัญที่สุด..."
                maxLength={240}
                className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
              />
            </div>

            {renderDynamicQuestion(
              PART1_QUESTIONS.m3SelectionReasons,
              data.m3SelectionReasons,
              '',
              (v) => onChange({ m3SelectionReasons: v as string[] }),
              () => {},
            )}
          </>
        )}

        {/* 1.4.11 & 1.4.12 Upper Secondary ONLY */}
        {showUpper && (
          <>
            {renderDynamicQuestion(
              PART1_QUESTIONS.m6CurrentTrack,
              data.m6CurrentTrack,
              data.m6CurrentTrackOther,
              (v) => onChange({ m6CurrentTrack: v as string }),
              (s) => onChange({ m6CurrentTrackOther: s }),
            )}
            {renderDynamicQuestion(
              PART1_QUESTIONS.m6WouldChooseSSP,
              data.m6WouldChooseSSP,
              '',
              (v) => onChange({ m6WouldChooseSSP: v as string }),
              () => {},
            )}
          </>
        )}
      </div>
    </div>
  );
}
