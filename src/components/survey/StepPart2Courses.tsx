import { useState } from 'react';
import { HelpCircle, CheckCircle2, Star, AlertCircle } from 'lucide-react';
import { ALL_ELECTIVE_COURSES, ELECTIVE_CATEGORIES } from '../../data/surveySchema';
import type { CourseRating } from '../../types/survey';
import { LikertScaleButtons } from './QuestionControls';

interface StepPart2CoursesProps {
  ratings: Record<string, CourseRating>;
  extraCourses: string;
  highlightMissing?: boolean;
  missingCourseIds?: Set<string>;
  onChange: (courseId: string, rating: CourseRating) => void;
  onExtraChange: (text: string) => void;
}

export function StepPart2Courses({
  ratings,
  extraCourses,
  highlightMissing,
  missingCourseIds,
  onChange,
  onExtraChange,
}: StepPart2CoursesProps) {
  const [activeCatId, setActiveCatId] = useState<string>('all');

  const answeredCount = ALL_ELECTIVE_COURSES.filter((c) => {
    const r = ratings[c.id];
    return r && (r.unknown || r.score !== null);
  }).length;

  const top5SelectedIds = ALL_ELECTIVE_COURSES.filter((c) => ratings[c.id]?.top5).map((c) => c.id);
  const top5Count = top5SelectedIds.length;
  const reachedTop5Limit = top5Count >= 5;

  const visibleCategories =
    activeCatId === 'all'
      ? ELECTIVE_CATEGORIES
      : ELECTIVE_CATEGORIES.filter((c) => c.id === activeCatId);

  const toggleTop5 = (courseId: string) => {
    const cur = ratings[courseId] || { score: null, unknown: false, top5: false };
    if (cur.top5) {
      onChange(courseId, { ...cur, top5: false });
      return;
    }
    if (reachedTop5Limit) return;
    onChange(courseId, { ...cur, unknown: false, top5: true });
  };

  return (
    <div className="space-y-5">
      {/* Header & Instructions */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] mb-1">ตอนที่ 2 จาก 5</p>
            <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#0B1F3A]">
              ความต้องการด้านรายวิชาเพิ่มเติมในแผนการเรียนสังคมศาสตร์ (31 วิชา)
            </h2>
            <ol className="text-xs sm:text-sm text-[#334155] mt-2 space-y-1 list-decimal pl-5 leading-relaxed">
              <li>อ่านชื่อวิชาและสาระโดยย่อ แล้วเลือกระดับสนใจ (5 = มากที่สุด, 4 = มาก, 3 = ปานกลาง, 2 = น้อย, 1 = น้อยที่สุด)</li>
              <li>หากอ่านแล้วไม่เข้าใจว่าวิชานี้เรียนเรื่องอะไร ให้เลือก “ยังไม่รู้จักวิชานี้ (ไม่แน่ใจ)” แทนการให้คะแนน</li>
              <li>เลือกวิชาที่อยากเรียนมากที่สุด <strong>5 วิชา</strong> (ไม่เกิน 5 วิชา)</li>
            </ol>
          </div>
          <div className="shrink-0 flex sm:flex-col gap-3 sm:gap-1 sm:text-right">
            <div>
              <span className="text-[11px] text-[#64748B] block">ประเมินแล้ว</span>
              <span className="font-heading text-base sm:text-lg font-semibold text-[#0B1F3A] tabular-nums">
                {answeredCount} / {ALL_ELECTIVE_COURSES.length} วิชา
              </span>
            </div>
            <div>
              <span className="text-[11px] text-[#64748B] block">เลือกวิชาโปรด 5 อันดับ</span>
              <span
                className={`font-heading text-base sm:text-lg font-semibold tabular-nums ${
                  reachedTop5Limit ? 'text-[#0D9488]' : 'text-[#1D4ED8]'
                }`}
              >
                {top5Count} / 5 วิชา
              </span>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 pt-2 border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => setActiveCatId('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeCatId === 'all'
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
            }`}
          >
            ทุกหมวด (31)
          </button>
          {ELECTIVE_CATEGORIES.map((cat) => {
            const catDone = cat.courses.filter((c) => {
              const r = ratings[c.id];
              return r && (r.unknown || r.score !== null);
            }).length;
            const active = activeCatId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCatId(cat.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
                }`}
              >
                {cat.number} ({catDone}/{cat.courses.length})
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Sticky Legend */}
      <div className="sticky top-[57px] z-20 bg-[#F8FAFC]/95 backdrop-blur-xs border-y border-[#E2E8F0] px-4 py-2 text-[11px] sm:text-xs text-[#334155] flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 tabular-nums">
          <span><strong>5</strong> มากที่สุด</span>
          <span><strong>4</strong> มาก</span>
          <span><strong>3</strong> ปานกลาง</span>
          <span><strong>2</strong> น้อย</span>
          <span><strong>1</strong> น้อยที่สุด</span>
        </div>
        <span
          className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
            reachedTop5Limit ? 'text-[#0D9488]' : 'text-[#1D4ED8]'
          }`}
        >
          {reachedTop5Limit ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Star className="w-3.5 h-3.5" />}
          สนใจเรียนมากที่สุด: {top5Count} / 5 วิชา
        </span>
      </div>

      {/* Course Cards */}
      <div className="space-y-6">
        {visibleCategories.map((cat) => (
          <section key={cat.id} className="space-y-3">
            <div className="px-1">
              <h3 className="font-heading text-base sm:text-lg font-semibold text-[#0B1F3A]">
                {cat.number} {cat.title} ({cat.courses.length} วิชา)
              </h3>
            </div>

            <div className="space-y-3">
              {cat.courses.map((course) => {
                const current = ratings[course.id] || { score: null, unknown: false, top5: false };
                const done = current.unknown || current.score !== null;
                const isMissingAlert = Boolean(highlightMissing && (missingCourseIds?.has(course.id) ?? !done));
                const disableTop5 = !current.top5 && reachedTop5Limit;

                return (
                  <article
                    key={course.id}
                    className={`bg-white border rounded-2xl p-4 sm:p-5 transition-colors ${
                      current.top5
                        ? 'border-[#1D4ED8] bg-[#EFF6FF]/20'
                        : isMissingAlert
                          ? 'border-[#D97706] bg-[#FFFBEB]/40'
                          : done
                            ? 'border-[#BFDBFE]'
                            : 'border-[#E2E8F0]'
                    }`}
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                      <div className="lg:col-span-6 space-y-1">
                        <div className="flex items-center gap-2 text-xs text-[#64748B]">
                          <span className="font-mono tabular-nums text-[#1D4ED8] font-semibold">
                            {course.code}
                          </span>
                          {done ? (
                            <span className="inline-flex items-center gap-1 text-[#0D9488] font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              ประเมินแล้ว
                            </span>
                          ) : isMissingAlert ? (
                            <span className="inline-flex items-center gap-1 text-[#B45309] font-semibold">
                              <AlertCircle className="w-3.5 h-3.5" />
                              ยังไม่ได้ตอบ
                            </span>
                          ) : null}
                          {current.top5 && (
                            <span className="inline-flex items-center gap-1 text-[#1D4ED8] font-semibold">
                              <Star className="w-3.5 h-3.5 fill-[#1D4ED8]" />
                              1 ใน 5 วิชาโปรด
                            </span>
                          )}
                        </div>
                        <h4 className="text-[15px] font-semibold text-[#0F172A] leading-snug">
                          {course.name}
                        </h4>
                        <p className="text-xs text-[#64748B] leading-relaxed">{course.description}</p>
                      </div>

                      <div className="lg:col-span-6 space-y-2.5">
                        <LikertScaleButtons
                          value={current.unknown ? null : current.score}
                          onChange={(score) =>
                            onChange(course.id, { ...current, score, unknown: false })
                          }
                          tone="royal"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onChange(course.id, {
                                score: null,
                                unknown: !current.unknown,
                                top5: !current.unknown ? false : current.top5,
                              })
                            }
                            className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                              current.unknown
                                ? 'bg-[#FFFBEB] border-[#D97706] text-[#B45309]'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:border-[#BFDBFE] hover:text-[#334155]'
                            }`}
                            aria-pressed={current.unknown}
                          >
                            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                            ยังไม่รู้จักวิชานี้ (ไม่แน่ใจ)
                          </button>

                          <button
                            type="button"
                            disabled={disableTop5}
                            onClick={() => toggleTop5(course.id)}
                            className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                              current.top5
                                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white cursor-pointer'
                                : disableTop5
                                  ? 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                                  : 'bg-[#EFF6FF]/60 border-[#BFDBFE] text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer'
                            }`}
                            aria-pressed={Boolean(current.top5)}
                          >
                            <Star className={`w-3.5 h-3.5 shrink-0 ${current.top5 ? 'fill-white' : ''}`} />
                            {current.top5 ? 'เลือกเป็น 5 วิชาโปรดแล้ว' : 'สนใจเรียน 5 วิชานี้'}
                          </button>
                        </div>
                        {disableTop5 && (
                          <p className="text-[11px] text-[#D97706] inline-flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            เลือกครบ 5 วิชาแล้ว (ยกเลิกวิชาเดิมเพื่อเปลี่ยน)
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* 2.2 Extra desired courses */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-2.5">
        <label htmlFor="part2ExtraCourses" className="block text-[15px] font-semibold text-[#0F172A]">
          <span className="text-[#1D4ED8] tabular-nums mr-2">2.2</span>
          วิชาที่ไม่อยู่ในรายการ แต่นักเรียนต้องการอยากให้มีในแผนการเรียนสังคมศาสตร์
        </label>
        <textarea
          id="part2ExtraCourses"
          rows={3}
          maxLength={800}
          value={extraCourses}
          onChange={(e) => onExtraChange(e.target.value)}
          placeholder="ระบุชื่อรายวิชาหรือเนื้อหาที่อยากให้เปิดสอนเพิ่มเติม..."
          className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#1D4ED8] resize-y"
        />
      </section>
    </div>
  );
}
