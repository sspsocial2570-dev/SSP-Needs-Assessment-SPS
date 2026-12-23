import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { GitCompare, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import type { PrePostPairComparison } from '../../types/survey';
import { ChartTooltip } from './ChartTooltip';
import { PrintSectionButton } from './PrintSectionButton';

interface DashboardPrePostProps {
  pairs: PrePostPairComparison[];
}

export function DashboardPrePost({ pairs }: DashboardPrePostProps) {
  const increased = pairs.filter((p) => p.deltaInterest > 0).length;
  const unchanged = pairs.filter((p) => p.deltaInterest === 0).length;
  const decreased = pairs.filter((p) => p.deltaInterest < 0).length;

  const avgPre =
    pairs.length > 0 ? pairs.reduce((s, p) => s + p.preInterestScore, 0) / pairs.length : 0;
  const avgPost =
    pairs.length > 0 ? pairs.reduce((s, p) => s + p.postInterestScore, 0) / pairs.length : 0;
  const avgDelta = avgPost - avgPre;

  const avgPreD =
    pairs.length > 0 ? pairs.reduce((s, p) => s + p.preMeanD, 0) / pairs.length : 0;
  const avgPostD =
    pairs.length > 0 ? pairs.reduce((s, p) => s + p.postMeanD, 0) / pairs.length : 0;
  const avgPreI =
    pairs.length > 0 ? pairs.reduce((s, p) => s + p.preMeanI, 0) / pairs.length : 0;
  const avgPostI =
    pairs.length > 0 ? pairs.reduce((s, p) => s + p.postMeanI, 0) / pairs.length : 0;

  const comparisonData = [
    { name: 'ความสนใจแผน SSP', ก่อนแนะแนว: Number(avgPre.toFixed(2)), หลังแนะแนว: Number(avgPost.toFixed(2)) },
    { name: 'สภาพปัจจุบัน (D)', ก่อนแนะแนว: Number(avgPreD.toFixed(2)), หลังแนะแนว: Number(avgPostD.toFixed(2)) },
    { name: 'ความคาดหวัง (I)', ก่อนแนะแนว: Number(avgPreI.toFixed(2)), หลังแนะแนว: Number(avgPostI.toFixed(2)) },
  ];

  if (pairs.length === 0) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-12 text-center space-y-3">
        <GitCompare className="w-10 h-10 text-[#94A3B8] mx-auto" />
        <h3 className="font-heading text-lg font-semibold text-[#0B1F3A]">
          ยังไม่พบคู่ข้อมูลก่อน–หลังที่ตรงกัน
        </h3>
        <p className="text-sm text-[#64748B] max-w-md mx-auto">
          ระบบจะจับคู่นักเรียนที่กรอกระดับชั้น ห้อง และเลขที่ตรงกันทั้งรอบ “ก่อนรับข้อมูลแนะแนว” และ “หลังรับข้อมูลแนะแนว” โดยอัตโนมัติ (หรือลองเปิดข้อมูลจำลองด้านบนเพื่อดูตัวอย่าง)
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
          <span className="text-xs text-[#64748B] block mb-1">จับคู่ได้ทั้งหมด</span>
          <span className="font-heading text-3xl font-semibold text-[#0B1F3A] tabular-nums">
            {pairs.length} <span className="text-sm font-normal text-[#64748B]">คู่</span>
          </span>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
          <span className="text-xs text-[#64748B] block mb-1">Δ ความสนใจเฉลี่ย</span>
          <span
            className={`font-heading text-3xl font-semibold tabular-nums ${
              avgDelta >= 0 ? 'text-[#0D9488]' : 'text-[#DC2626]'
            }`}
          >
            {avgDelta >= 0 ? `+${avgDelta.toFixed(2)}` : avgDelta.toFixed(2)}
          </span>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
          <span className="text-xs text-[#64748B] block mb-1">ความสนใจเพิ่มขึ้น</span>
          <span className="font-heading text-3xl font-semibold text-[#0D9488] tabular-nums">
            {increased} <span className="text-sm font-normal text-[#64748B]">({((increased / pairs.length) * 100).toFixed(1)}%)</span>
          </span>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
          <span className="text-xs text-[#64748B] block mb-1">คงเดิม / ลดลง</span>
          <span className="font-heading text-2xl font-semibold text-[#334155] tabular-nums">
            {unchanged} / {decreased}
          </span>
        </div>
      </div>

      <section id="prepost-chart-card" className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl p-6">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="font-heading text-lg font-semibold text-[#0B1F3A]">
              เปรียบเทียบค่าเฉลี่ยก่อน vs หลังรับข้อมูลแนะแนว
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">คำนวณเฉพาะคู่ข้อมูลที่จับคู่ได้จริง ({pairs.length} คู่)</p>
          </div>
          <PrintSectionButton targetId="prepost-chart-card" />
        </div>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
              <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip decimals={2} />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Bar dataKey="ก่อนแนะแนว" fill="#64748B" radius={[6, 6, 0, 0]} maxBarSize={54} />
              <Bar dataKey="หลังแนะแนว" fill="#1D4ED8" radius={[6, 6, 0, 0]} maxBarSize={54} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Matched Pair Table */}
      <div id="prepost-table-card" className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
          <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">
            ตารางจับคู่คำตอบรายบุคคลแบบไม่ระบุตัวตน
          </h3>
          <PrintSectionButton targetId="prepost-table-card" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#475569]">
                <th className="px-4 py-3">Pair Key</th>
                <th className="px-4 py-3">ระดับชั้น / ห้อง / เลขที่</th>
                <th className="px-4 py-3 text-center">ความสนใจ (ก่อน)</th>
                <th className="px-4 py-3 text-center">ความสนใจ (หลัง)</th>
                <th className="px-4 py-3 text-center">การเปลี่ยนแปลง</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {pairs.map((p) => (
                <tr key={p.pairKey} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                    {p.pairKey}
                  </td>
                  <td className="px-4 py-3 text-[#0F172A] tabular-nums">
                    {p.gradeLevel} ห้อง {p.classroom} เลขที่ {p.studentNumber}
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums text-[#64748B]">
                    {p.preInterestScore || '—'} / 3
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums font-semibold text-[#1D4ED8]">
                    {p.postInterestScore || '—'} / 3
                  </td>
                  <td className="px-4 py-3 text-center">
                    {p.deltaInterest > 0 ? (
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#0D9488] tabular-nums">
                        <ArrowUpRight className="w-3.5 h-3.5" />+{p.deltaInterest}
                      </span>
                    ) : p.deltaInterest < 0 ? (
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#DC2626] tabular-nums">
                        <ArrowDownRight className="w-3.5 h-3.5" />
                        {p.deltaInterest}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-xs text-[#64748B]">
                        <Minus className="w-3.5 h-3.5" />
                        คงเดิม
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
