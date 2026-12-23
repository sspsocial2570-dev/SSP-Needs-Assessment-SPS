import { Check, ArrowRight, RotateCcw, Calendar, ShieldCheck, BookOpen } from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import type { SurveyDraft, SurveyRound } from '../../types/survey';

interface StepWelcomeProps {
  draft: SurveyDraft;
  hasSavedDraft: boolean;
  onUpdate: (patch: Partial<SurveyDraft>) => void;
  onNext: () => void;
  onClearDraft: () => void;
}

export function StepWelcome({
  draft,
  hasSavedDraft,
  onUpdate,
  onNext,
  onClearDraft,
}: StepWelcomeProps) {
  const canStart = draft.consented;

  return (
    <div className="space-y-6">
      {/* Hero Banner with Editorial Photography and Measured Navy Scrim */}
      <section className="relative rounded-2xl overflow-hidden bg-[#0B1F3A] text-white min-h-[280px] sm:min-h-[320px] flex items-end">
        <img
          src={APP_CONFIG.assets.heroBanner}
          alt="ห้องสมุดและห้องสัมมนาแผนการเรียนสังคมศาสตร์ โรงเรียนศีขรภูมิพิสัย"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,31,58,0.55) 0%, rgba(11,31,58,0.88) 65%, rgba(11,31,58,0.96) 100%)',
          }}
        />
        <div className="relative z-10 p-6 sm:p-10 w-full max-w-4xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#BFDBFE] mb-3">
            {APP_CONFIG.badgeLabel}
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl lg:text-[34px] font-semibold leading-tight text-white mb-3">
            {APP_CONFIG.assessmentTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {APP_CONFIG.schoolName} · {APP_CONFIG.officeName}
          </p>
        </div>
      </section>

      {/* Instructions & PDPA Consent Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 text-[#0B1F3A] mb-3">
                <BookOpen className="w-5 h-5 text-[#1D4ED8]" />
                <h2 className="font-heading text-lg font-semibold">คำชี้แจงในการทำแบบประเมิน</h2>
              </div>
              <ol className="space-y-3 text-sm text-[#334155] leading-relaxed list-decimal pl-5">
                <li>
                  แบบประเมินนี้จัดทำขึ้นเพื่อศึกษาสภาพความต้องการ ความสนใจ บริบททางเศรษฐกิจและสังคมของครอบครัว
                  เป้าหมายประกอบอาชีพ แนวทางการศึกษาต่อระดับอุดมศึกษา ปัญหา อุปสรรค
                  ข้อเสนอแนะในการจัดการเรียนการสอนสังคมศึกษา และรูปแบบการเรียนรู้ที่ผู้เรียนสนใจ
                </li>
                <li>
                  ข้อมูลจากการประเมินจะนำไปใช้เป็นข้อมูลวิสัยทัศน์ พันธกิจ หลักการ จุดมุ่งหมาย สมรรถนะสำคัญ
                  คุณลักษณะอันพึงประสงค์ คำอธิบายหลักสูตร โครงสร้างรายวิชา คำอธิบายรายวิชา ผลการเรียนรู้
                  การจัดกิจกรรม กิจกรรมเสริมหลักสูตร การวัดและการประเมินผลของแผนการเรียนสังคมศาสตร์
                </li>
              </ol>
            </div>

            <div className="pt-6 border-t border-[#E2E8F0]">
              <div className="flex items-center gap-2 text-[#0B1F3A] mb-3">
                <ShieldCheck className="w-5 h-5 text-[#0D9488]" />
                <h2 className="font-heading text-lg font-semibold">
                  การยินยอมและการคุ้มครองข้อมูลส่วนบุคคล (PDPA)
                </h2>
              </div>
              <ol className="space-y-2.5 text-sm text-[#334155] leading-relaxed list-decimal pl-5">
                <li>การตอบแบบประเมินเป็นไปโดยสมัครใจ และไม่มีผลต่อคะแนนหรือผลการเรียนของนักเรียน</li>
                <li>
                  ไม่ต้องเขียนชื่อ–นามสกุล ใช้เพียงระดับชั้น ห้อง และเลขที่ เพื่อจับคู่คำตอบก่อนและหลังรับข้อมูลแนะแนว
                </li>
                <li>
                  กรุณาตอบคำถามให้ครบทุกข้อก่อนส่งแบบประเมิน โดยสามารถย้อนกลับไป–กลับมาแก้ไขได้ตลอดเวลา
                  ข้อมูลจะถูกนำไปใช้เพื่อพัฒนาหลักสูตรแผนสังคมศาสตร์เท่านั้น รายงานเป็นภาพรวม ไม่ระบุตัวบุคคล
                  และเมื่อส่งแล้วจะแสดงผลวิเคราะห์ความถนัดสายสังคมศาสตร์ส่วนบุคคลทันที
                </li>
              </ol>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-[#E2E8F0] hidden sm:block">
            <img
              src={APP_CONFIG.assets.studentsSeminar}
              alt="นักเรียนแลกเปลี่ยนเรียนรู้และศึกษาแผนที่ในห้องสมุด"
              referrerPolicy="no-referrer"
              className="w-full h-44 object-cover"
            />
          </div>
        </div>

        {/* Right: Consent, Date, Assessment Round */}
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#0B1F3A] mb-1">
                ยืนยันข้อมูลก่อนเริ่มทำแบบประเมิน
              </h2>
              <p className="text-xs text-[#64748B]">
                ใช้เวลาตอบประมาณ 5–8 นาที ระบบจะบันทึกร่างอัตโนมัติระหว่างทำ
              </p>
            </div>

            {/* Assessment Round */}
            <div className="space-y-2.5">
              <label className="block text-sm font-medium text-[#0F172A]">
                รอบการประเมิน <span className="text-[#DC2626]">*</span>
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  {
                    value: 'pre' as SurveyRound,
                    title: 'ก่อนรับข้อมูลการแนะแนว',
                    desc: 'สำหรับผู้ตอบครั้งแรกก่อนเข้าร่วมกิจกรรมแนะแนวแผน SSP',
                  },
                  {
                    value: 'post' as SurveyRound,
                    title: 'หลังรับข้อมูลการแนะแนว',
                    desc: 'สำหรับเปรียบเทียบความสนใจและการตัดสินใจหลังรับข้อมูลแล้ว',
                  },
                ].map((item) => {
                  const selected = draft.round === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => onUpdate({ round: item.value })}
                      className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                        selected
                          ? 'bg-[#EFF6FF] border-[#2563EB]'
                          : 'bg-white border-[#E2E8F0] hover:border-[#BFDBFE]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                          selected ? 'border-[#1D4ED8] bg-[#1D4ED8]' : 'border-[#94A3B8] bg-white'
                        }`}
                      >
                        {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-[#0B1F3A]">{item.title}</span>
                        <span className="block text-xs text-[#64748B] mt-0.5">{item.desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date */}
            <div className="space-y-2">
              <label htmlFor="survey-date" className="block text-sm font-medium text-[#0F172A]">
                วันที่ตอบแบบประเมิน
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="survey-date"
                  type="date"
                  value={draft.submittedDate}
                  onChange={(e) => onUpdate({ submittedDate: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>
            </div>

            {/* Consent Checkbox */}
            <button
              type="button"
              onClick={() => onUpdate({ consented: !draft.consented })}
              className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                draft.consented
                  ? 'bg-[#EFF6FF] border-[#2563EB]'
                  : 'bg-[#FFFBEB] border-[#FCD34D] hover:bg-[#FEF3C7]/60'
              }`}
              aria-pressed={draft.consented}
            >
              <span
                className={`mt-0.5 w-5 h-5 rounded-md border shrink-0 flex items-center justify-center transition-colors ${
                  draft.consented
                    ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                    : 'bg-white border-[#D97706]'
                }`}
              >
                {draft.consented && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </span>
              <span className="text-sm font-medium text-[#0B1F3A] leading-snug">
                ข้าพเจ้ายินดีตอบแบบประเมินนี้ <span className="text-[#DC2626]">*</span>
                <span className="block text-xs font-normal text-[#64748B] mt-1">
                  รับทราบว่าเป็นการตอบโดยสมัครใจ ไม่ระบุชื่อ–นามสกุล และสามารถย้อนกลับไป–กลับมาตอบให้ครบทุกข้อได้
                </span>
              </span>
            </button>
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              disabled={!canStart}
              onClick={onNext}
              className={`w-full min-h-[48px] px-6 py-3 rounded-xl font-medium text-sm inline-flex items-center justify-center gap-2 transition-all ${
                canStart
                  ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF] cursor-pointer shadow-xs'
                  : 'bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
              }`}
            >
              {hasSavedDraft && draft.consented ? 'ดำเนินการทำแบบประเมินต่อ' : 'เริ่มทำแบบประเมิน'}
              <ArrowRight className="w-4 h-4" />
            </button>

            {hasSavedDraft && (
              <button
                type="button"
                onClick={onClearDraft}
                className="w-full py-2.5 text-xs font-medium text-[#64748B] hover:text-[#DC2626] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                ล้างร่างเดิมและเริ่มใหม่
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
