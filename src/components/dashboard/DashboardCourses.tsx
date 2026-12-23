import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Star } from 'lucide-react';
import { ELECTIVE_CATEGORIES } from '../../data/surveySchema';
import type { SurveySubmission } from '../../types/survey';
import { computeCourseStats } from '../../utils/analytics';
import { ChartTooltip } from './ChartTooltip';
import { PrintSectionButton } from './PrintSectionButton';

interface DashboardCoursesProps {
  items: SurveySubmission[];
}

export function DashboardCourses({ items }: DashboardCoursesProps) {
  const [catFilter, setCatFilter] = useState<string>('all');
  const [metric, setMetric] = useState<'top5' | 'mean'>('top5');

  const allStats = useMemo(() => computeCourseStats(items), [items]);
  const filtered = useMemo(() => {
    const base = catFilter === 'all' ? allStats : allStats.filter((s) => s.categoryId === catFilter);
    return [...base].sort((a, b) =>
      metric === 'top5'
        ? b.top5Count - a.top5Count || b.meanScore - a.meanScore
        : b.meanScore - a.meanScore || b.top5Count - a.top5Count,
    );
  }, [allStats, catFilter, metric]);

  const chartData = filtered.slice(0, 12).map((c) => ({
    name: c.code,
    label: c.name,
    value: metric === 'top5' ? c.top5Count : Number(c.meanScore.toFixed(2)),
    pct: metric === 'top5' ? c.top5Pct : undefined,
  }));

  const extraCoursesList = useMemo(
    () =>
      items
        .filter((s) => s.part2ExtraCourses && s.part2ExtraCourses.trim().length > 0)
        .map((s) => ({ id: s.id, grade: s.gradeLevel, text: s.part2ExtraCourses.trim() })),
    [items],
  );

  return (
    <div className="space-y-6">
      <div id="courses-chart-card" className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#0B1F3A]">
                อันดับรายวิชาเพิ่มเติมยอดนิยม (31 วิชา ใน 6 หมวด)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                สลับดูได้ทั้งจำนวนโหวต “สนใจเรียน 5 วิชานี้” และค่าเฉลี่ยความต้องการ (1.00–5.00)
              </p>
            </div>
            <PrintSectionButton targetId="courses-chart-card" />
          </div>
          <div className="no-print flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setMetric('top5')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                metric === 'top5' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-[#64748B]'
              }`}
            >
              โหวต 5 วิชาโปรด
            </button>
            <button
              type="button"
              onClick={() => setMetric('mean')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                metric === 'mean' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-[#64748B]'
              }`}
            >
              คะแนนเฉลี่ย (5)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
              catFilter === 'all' ? 'bg-[#0B1F3A] text-white' : 'bg-[#F1F5F9] text-[#334155]'
            }`}
          >
            ทุกหมวด (31)
          </button>
          {ELECTIVE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCatFilter(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                catFilter === cat.id ? 'bg-[#1D4ED8] text-white' : 'bg-[#F1F5F9] text-[#334155]'
              }`}
            >
              {cat.number} ({cat.courses.length})
            </button>
          ))}
        </div>

        <div className="h-[300px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
              <YAxis
                domain={metric === 'mean' ? [0, 5] : [0, 'auto']}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={
                  <ChartTooltip
                    decimals={metric === 'mean' ? 2 : 0}
                    valueSuffix={metric === 'top5' ? ' คน' : ''}
                  />
                }
              />
              <Bar
                dataKey="value"
                name={metric === 'top5' ? 'เลือกเป็น 5 วิชาโปรด' : 'ค่าเฉลี่ยความต้องการ'}
                fill="#1D4ED8"
                radius={[6, 6, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Full Table */}
      <div id="courses-table-card" className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
        <div className="px-6 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
          <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">
            ตารางสรุปผลรายวิชาเพิ่มเติม ({filtered.length} วิชา)
          </h3>
          <PrintSectionButton targetId="courses-table-card" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#475569]">
                <th className="px-4 py-3 text-center w-14">อันดับ</th>
                <th className="px-4 py-3 w-20">ข้อ</th>
                <th className="px-4 py-3">ชื่อรายวิชา</th>
                <th className="px-4 py-3 text-right w-32">โหวต 5 วิชาโปรด</th>
                <th className="px-4 py-3 text-right w-24">ผู้ให้คะแนน</th>
                <th className="px-4 py-3 text-right w-24">เฉลี่ย (5)</th>
                <th className="px-4 py-3 w-40">ยังไม่รู้จักวิชานี้</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {filtered.map((c, idx) => (
                <tr key={c.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-3 text-center font-semibold tabular-nums text-[#0B1F3A]">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                    {c.code}
                  </td>
                  <td className="px-4 py-3 text-[#0F172A] font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8]">
                      <Star className="w-3.5 h-3.5 fill-[#1D4ED8]" />
                      {c.top5Count} ({c.top5Pct.toFixed(1)}%)
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#64748B]">{c.ratedCount}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-[#0B1F3A]">
                    {c.meanScore.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#D97706] rounded-full"
                          style={{ width: `${Math.min(100, c.unknownPct)}%` }}
                        />
                      </div>
                      <span className="text-xs text-[#64748B] tabular-nums w-12 text-right">
                        {c.unknownPct.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2.2 Open-ended extra courses */}
      {extraCoursesList.length > 0 && (
        <section id="courses-extra-card" className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">
              2.2 รายวิชาเพิ่มเติมที่นักเรียนเสนอเพิ่ม ({extraCoursesList.length} ข้อเสนอ)
            </h3>
            <PrintSectionButton targetId="courses-extra-card" />
          </div>
          <div className="divide-y divide-[#E2E8F0] max-h-[260px] overflow-y-auto print:max-h-none">
            {extraCoursesList.slice(0, 40).map((item) => (
              <div key={item.id} className="py-2.5 flex items-baseline gap-3 text-sm">
                <span className="text-xs font-medium text-[#1D4ED8] shrink-0">{item.grade}</span>
                <span className="text-[#334155]">{item.text}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
