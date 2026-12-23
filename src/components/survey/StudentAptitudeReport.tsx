import { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Award, Compass, Printer, Star, Sparkles } from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { computeStudentAptitude } from '../../utils/aptitude';
import type { SurveySubmission } from '../../types/survey';

interface StudentAptitudeReportProps {
  submission: SurveySubmission;
}

export function StudentAptitudeReport({ submission }: StudentAptitudeReportProps) {
  const result = useMemo(() => computeStudentAptitude(submission), [submission]);

  const gaugeColor =
    result.tierTone === 'high'
      ? '#0D9488'
      : result.tierTone === 'good'
        ? '#1D4ED8'
        : result.tierTone === 'moderate'
          ? '#D97706'
          : '#64748B';

  const gaugeData = [
    { name: 'ความถนัดสังคมศาสตร์', value: result.overallPct },
    { name: 'ส่วนที่เหลือ', value: Math.max(0, 100 - result.overallPct) },
  ];

  const radarData = result.trackScores.map((t) => ({
    subject: t.shortLabel,
    fullName: t.trackLabel,
    score: t.score,
    fullMark: 100,
  }));

  const dimensionBarData = result.dimensions.map((d) => ({
    name: d.shortLabel,
    fullName: d.label,
    score: d.score,
    weight: d.weight,
    note: d.note,
  }));

  return (
    <div className="space-y-6 text-left">
      {/* Official Print-only Header */}
      <div className="hidden print:block border-b-2 border-[#0B1F3A] pb-3 mb-4">
        <p className="text-xs text-[#64748B]">
          {APP_CONFIG.schoolName} · {APP_CONFIG.officeName}
        </p>
        <h1 className="font-heading text-xl font-bold text-[#0B1F3A]">
          รายงานผลการวิเคราะห์ความถนัดทางสังคมศาสตร์ส่วนบุคคล (SSP Aptitude Profile)
        </h1>
        <p className="text-xs text-[#334155] mt-1 tabular-nums">
          รหัสอ้างอิง: {submission.referenceCode} · {submission.gradeLevel} ห้อง {submission.classroom} เลขที่{' '}
          {submission.studentNumber} · วันที่ {submission.submittedDate}
        </p>
      </div>

      {/* Main Aptitude Score Card */}
      <section className="bg-white border border-[#BFDBFE] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
              <Sparkles className="w-3.5 h-3.5" />
              ผลวิเคราะห์ความถนัดเฉพาะบุคคล (Social Science Aptitude)
            </span>
            <h3 className="font-heading text-xl sm:text-2xl font-semibold text-[#0B1F3A]">
              คุณมีความถนัดและสอดคล้องกับสายสังคมศาสตร์
            </h3>
            <p className="text-xs text-[#64748B]">
              คำนวณจากผลการเรียน ทัศนคติ อาชีพ/คณะเป้าหมาย ความสนใจรายวิชา 31 วิชา และความมุ่งมั่นต่อแผน SSP
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print shrink-0 px-4 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#BFDBFE] text-xs font-medium text-[#0B1F3A] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-[#1D4ED8]" />
            พิมพ์ผลความถนัด
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Radial / Donut Gauge */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="relative w-52 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={gaugeData}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                    innerRadius={70}
                    outerRadius={94}
                    stroke="none"
                    cornerRadius={6}
                  >
                    <Cell fill={gaugeColor} />
                    <Cell fill="#E2E8F0" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="font-heading text-4xl font-bold text-[#0B1F3A] tabular-nums leading-none">
                  {result.overallPct}%
                </span>
                <span className="text-[11px] font-medium text-[#64748B] mt-1.5">
                  ความถนัดสายสังคมฯ
                </span>
              </div>
            </div>
          </div>

          {/* Interpretation */}
          <div className="md:col-span-7 space-y-4">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold ${
                result.tierTone === 'high'
                  ? 'bg-[#F0FDFA] border border-[#99F6E4] text-[#0D9488]'
                  : result.tierTone === 'good'
                    ? 'bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8]'
                    : result.tierTone === 'moderate'
                      ? 'bg-[#FFFBEB] border border-[#FCD34D] text-[#B45309]'
                      : 'bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155]'
              }`}
            >
              <Award className="w-4 h-4 shrink-0" />
              {result.tierLabel}
            </div>

            <p className="text-sm text-[#334155] leading-relaxed">{result.tierSummary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              {result.topTracks.map((track, idx) => (
                <div
                  key={track.categoryId}
                  className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-1"
                >
                  <span className="text-[10px] font-semibold text-[#1D4ED8] block tabular-nums">
                    เด่นอันดับ {idx + 1} · {track.score}%
                  </span>
                  <span className="text-xs font-semibold text-[#0B1F3A] leading-snug block">
                    {track.shortLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Charts Row: Radar (6 Specialty Tracks) + Bar (5 Scoring Dimensions) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-3">
          <div>
            <h4 className="font-heading text-base font-semibold text-[#0B1F3A]">
              กราฟเรดาร์ความถนัดเฉพาะทาง 6 ด้าน (%)
            </h4>
            <p className="text-xs text-[#64748B] mt-0.5">
              เปรียบเทียบความสนใจและความสอดคล้องในแต่ละหมวดวิชาสังคมศาสตร์
            </p>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="#E2E8F0" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fontSize: 11, fill: '#0F172A' }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fill: '#64748B' }}
                />
                <Radar
                  name="ความถนัด (%)"
                  dataKey="score"
                  stroke="#1D4ED8"
                  fill="#2563EB"
                  fillOpacity={0.28}
                  strokeWidth={2}
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'ความถนัด']}
                  labelFormatter={(_, payload) =>
                    (payload?.[0]?.payload as { fullName?: string } | undefined)?.fullName || ''
                  }
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-3">
          <div>
            <h4 className="font-heading text-base font-semibold text-[#0B1F3A]">
              คะแนนวิเคราะห์แยกตาม 5 องค์ประกอบหลัก (%)
            </h4>
            <p className="text-xs text-[#64748B] mt-0.5">
              ถ่วงน้ำหนักรวมกันเพื่อคำนวณเปอร์เซ็นต์ความถนัดสายสังคมศาสตร์
            </p>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dimensionBarData}
                layout="vertical"
                margin={{ top: 8, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                  unit="%"
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={88}
                  tick={{ fontSize: 11, fill: '#0F172A' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'คะแนนองค์ประกอบ']}
                  labelFormatter={(_, payload) => {
                    const p = payload?.[0]?.payload as { fullName?: string; weight?: number } | undefined;
                    return p ? `${p.fullName} (น้ำหนัก ${p.weight}%)` : '';
                  }}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="score" fill="#0F2A56" radius={[0, 6, 6, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Recommendations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#0B1F3A]">
            <Compass className="w-4 h-4 text-[#1D4ED8]" />
            <h4 className="font-heading text-base font-semibold">
              แนวทางสายอาชีพและสาขาที่โดดเด่นสำหรับคุณ
            </h4>
          </div>
          <div className="space-y-3">
            {result.topTracks.map((track, idx) => (
              <div
                key={track.categoryId}
                className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0B1F3A]">
                    {idx + 1}. {track.trackLabel}
                  </span>
                  <span className="text-xs font-bold text-[#1D4ED8] tabular-nums">
                    {track.score}%
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B]">
                  อาชีพแนะนำ: {track.recommendedCareers.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#0B1F3A]">
            <Star className="w-4 h-4 text-[#1D4ED8] fill-[#1D4ED8]" />
            <h4 className="font-heading text-base font-semibold">
              รายวิชาเพิ่มเติมที่ตรงความสนใจของคุณ (Top 5)
            </h4>
          </div>
          {result.favoriteElectives.length === 0 ? (
            <p className="text-xs text-[#64748B] py-4">ไม่ได้เลือกรายวิชาโปรดไว้</p>
          ) : (
            <div className="space-y-2.5">
              {result.favoriteElectives.map((course) => (
                <div
                  key={course.code}
                  className="p-3 rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] font-semibold text-[#1D4ED8] mr-2">
                      {course.code}
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-[#0B1F3A]">
                      {course.name}
                    </span>
                  </div>
                  {course.score !== null && (
                    <span className="text-xs font-semibold text-[#0D9488] tabular-nums shrink-0">
                      {course.score}/5
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
