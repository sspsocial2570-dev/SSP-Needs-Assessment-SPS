import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Users, GitCompare, TrendingUp, Target, AlertTriangle } from 'lucide-react';
import type {
  PNIItemResult,
  PrePostPairComparison,
  SurveySubmission,
} from '../../types/survey';
import {
  computeSingleChoiceCounts,
  computeSubPartSummaries,
  getInterestNumericScore,
} from '../../utils/analytics';
import { ChartTooltip } from './ChartTooltip';
import { PrintSectionButton } from './PrintSectionButton';

interface DashboardOverviewProps {
  items: SurveySubmission[];
  pniItems: PNIItemResult[];
  pairs: PrePostPairComparison[];
  onGoToPNI: () => void;
}

const PIE_COLORS = ['#0B1F3A', '#1D4ED8', '#94A3B8', '#CBD5E1'];

export function DashboardOverview({
  items,
  pniItems,
  pairs,
  onGoToPNI,
}: DashboardOverviewProps) {
  const preCount = items.filter((i) => i.round === 'pre').length;
  const postCount = items.filter((i) => i.round === 'post').length;

  const avgMeanD =
    pniItems.length > 0 ? pniItems.reduce((s, p) => s + p.meanD, 0) / pniItems.length : 0;
  const avgMeanI =
    pniItems.length > 0 ? pniItems.reduce((s, p) => s + p.meanI, 0) / pniItems.length : 0;
  const overallPNI = avgMeanD > 0 ? (avgMeanI - avgMeanD) / avgMeanD : 0;

  const decisionScores = items
    .map((i) => getInterestNumericScore(i.part5Interest.postGuidanceDecision))
    .filter((n) => n > 0);
  const topChoicePct =
    decisionScores.length > 0
      ? (decisionScores.filter((s) => s === 3).length / decisionScores.length) * 100
      : 0;
  const decidingPct =
    decisionScores.length > 0
      ? (decisionScores.filter((s) => s === 2).length / decisionScores.length) * 100
      : 0;

  const subPartData = computeSubPartSummaries(pniItems).map((s) => ({
    name: s.shortLabel,
    สภาพปัจจุบัน_D: Number(s.meanD.toFixed(2)),
    ความคาดหวัง_I: Number(s.meanI.toFixed(2)),
    pni: Number(s.pniModified.toFixed(3)),
  }));

  const gradeDistribution = computeSingleChoiceCounts(items, (s) => s.gradeLevel).sort((a, b) =>
    a.label.localeCompare(b.label, 'th'),
  );

  const interestDist = computeSingleChoiceCounts(
    items,
    (s) => s.part5Interest.postGuidanceDecision,
  ).map((row) => ({
    name: row.label.includes('สนใจอย่างยิ่ง') ? 'สนใจอย่างยิ่ง (อันดับ 1)' : row.label,
    value: row.count,
    pct: row.pct,
  }));

  const top5 = pniItems.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section id="ov-kpi" className="print-scope-item grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-medium">
            <span>ผู้ตอบแบบประเมินทั้งหมด</span>
            <Users className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <p className="font-heading text-3xl font-semibold text-[#0B1F3A] tabular-nums">
            {items.length.toLocaleString('en-US')}
            <span className="text-sm font-normal text-[#64748B] ml-1.5">ชุด</span>
          </p>
          <p className="text-xs text-[#64748B] tabular-nums">
            ก่อนแนะแนว {preCount} · หลังแนะแนว {postCount}
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-medium">
            <span>คู่ข้อมูลก่อน–หลังที่จับคู่ได้</span>
            <GitCompare className="w-4 h-4 text-[#0D9488]" />
          </div>
          <p className="font-heading text-3xl font-semibold text-[#0B1F3A] tabular-nums">
            {pairs.length.toLocaleString('en-US')}
            <span className="text-sm font-normal text-[#64748B] ml-1.5">คู่</span>
          </p>
          <p className="text-xs text-[#64748B]">จับคู่ด้วย Pair Key (ชั้น/ห้อง/เลขที่)</p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-medium">
            <span>ดัชนี PNI Modified เฉลี่ย (94 ข้อ)</span>
            <Target className="w-4 h-4 text-[#D97706]" />
          </div>
          <p className="font-heading text-3xl font-semibold text-[#0B1F3A] tabular-nums">
            {overallPNI.toFixed(3)}
          </p>
          <p className="text-xs text-[#64748B] tabular-nums">
            D เฉลี่ย {avgMeanD.toFixed(2)} · I เฉลี่ย {avgMeanI.toFixed(2)}
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-medium">
            <span>สนใจอย่างยิ่ง (อันดับ 1)</span>
            <TrendingUp className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <p className="font-heading text-3xl font-semibold text-[#0B1F3A] tabular-nums">
            {topChoicePct.toFixed(1)}%
          </p>
          <p className="text-xs text-[#64748B] tabular-nums">
            อยู่ระหว่างตัดสินใจ {decidingPct.toFixed(1)}%
          </p>
        </div>
      </section>

      {/* Main Chart Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <section id="ov-di-chart" className="print-scope-item xl:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#0B1F3A]">
                เปรียบเทียบสภาพปัจจุบัน (D) กับความคาดหวัง (I) รายด้าน
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                คะแนนเฉลี่ย 1.00 – 5.00 แยกตาม 5 ด้านย่อย (รวม 94 ข้อ)
              </p>
            </div>
            <PrintSectionButton targetId="ov-di-chart" />
          </div>
          <div className="h-[300px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subPartData} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip decimals={2} />} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                <Bar dataKey="สภาพปัจจุบัน_D" name="สภาพปัจจุบัน (D)" fill="#64748B" radius={[6, 6, 0, 0]} maxBarSize={36} />
                <Bar dataKey="ความคาดหวัง_I" name="ความคาดหวัง (I)" fill="#1D4ED8" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section id="ov-top5-pni" className="print-scope-item xl:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="font-heading text-lg font-semibold text-[#0B1F3A]">
                  5 ประเด็นเร่งพัฒนาสูงสุด (Top Priority PNI)
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  จัดลำดับจาก 94 ข้อ ตาม PNI Modified = (I − D) / D
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <PrintSectionButton targetId="ov-top5-pni" />
                <button
                  type="button"
                  onClick={onGoToPNI}
                  className="no-print text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  ดูทั้ง 94 ข้อ →
                </button>
              </div>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {top5.map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-md bg-[#FEF2F2] text-[#DC2626] text-xs font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                    {item.rank}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px] text-[#64748B] tabular-nums">
                      <span className="font-mono font-medium text-[#1D4ED8]">{item.code}</span>
                      <span>·</span>
                      <span>D {item.meanD.toFixed(2)}</span>
                      <span>→</span>
                      <span>I {item.meanI.toFixed(2)}</span>
                    </div>
                    <p className="text-sm text-[#0F172A] leading-snug mt-0.5">{item.statement}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block font-mono text-sm font-bold text-[#DC2626] tabular-nums">
                      {item.pniModified.toFixed(3)}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#D97706]">
                      <AlertTriangle className="w-3 h-3" />
                      เร่งด่วน
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section id="ov-grade" className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl p-6">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#0B1F3A]">
                จำนวนผู้ตอบจำแนกตามระดับชั้น (ม.1–ม.6)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">แสดงจำนวนและสัดส่วนร้อยละของกลุ่มตัวอย่าง</p>
            </div>
            <PrintSectionButton targetId="ov-grade" />
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeDistribution} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#334155' }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip decimals={0} valueSuffix=" คน" />} />
                <Bar dataKey="count" name="จำนวนนักเรียน" fill="#0F2A56" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section id="ov-decision" className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl p-6">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#0B1F3A]">
                การตัดสินใจเข้าศึกษาต่อแผน SSP (ข้อ 5.3)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">หลังได้รับข้อมูลการแนะแนวทางการศึกษา</p>
            </div>
            <PrintSectionButton targetId="ov-decision" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-6 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={interestDist}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={86}
                    paddingAngle={2}
                  >
                    {interestDist.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip decimals={0} valueSuffix=" คน" />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="sm:col-span-6 space-y-3">
              {interestDist.map((row, idx) => (
                <div key={row.name} className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-2 text-[#334155]">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span>{row.name}</span>
                  </span>
                  <span className="font-medium text-[#0B1F3A] tabular-nums whitespace-nowrap">
                    {row.value} ({row.pct.toFixed(1)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
