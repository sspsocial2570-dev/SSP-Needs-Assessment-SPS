import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { AlertTriangle, ArrowUpDown } from 'lucide-react';
import { NEEDS_SUB_TABS } from '../../data/surveySchema';
import type { NeedsSubTabId, PNIItemResult } from '../../types/survey';
import { ChartTooltip } from './ChartTooltip';
import { PrintSectionButton } from './PrintSectionButton';

interface DashboardPNIProps {
  pniItems: PNIItemResult[];
}

export function DashboardPNI({ pniItems }: DashboardPNIProps) {
  const [subFilter, setSubFilter] = useState<'all' | NeedsSubTabId>('all');
  const [sortBy, setSortBy] = useState<'pni' | 'gap' | 'meanI' | 'meanD'>('pni');

  const filtered = useMemo(() => {
    const list =
      subFilter === 'all' ? pniItems : pniItems.filter((p) => p.subTabId === subFilter);
    return [...list].sort((a, b) => {
      if (sortBy === 'gap') return b.gap - a.gap;
      if (sortBy === 'meanI') return b.meanI - a.meanI;
      if (sortBy === 'meanD') return a.meanD - b.meanD; // lowest current first
      return b.pniModified - a.pniModified;
    });
  }, [pniItems, subFilter, sortBy]);

  const topChartData = filtered.slice(0, 12).map((item) => ({
    name: `${item.code}`,
    label: item.statement,
    PNI: Number(item.pniModified.toFixed(3)),
    สภาพปัจจุบัน_D: Number(item.meanD.toFixed(2)),
    ความคาดหวัง_I: Number(item.meanI.toFixed(2)),
  }));

  const avgPNI =
    pniItems.length > 0
      ? pniItems.reduce((s, p) => s + p.pniModified, 0) / pniItems.length
      : 0;

  return (
    <div className="space-y-6">
      <div id="pni-chart-card" className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#0B1F3A]">
                วิเคราะห์ดัชนีความต้องการจำเป็นรายข้อ (PNI Modified)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                สูตรคำนวณ: PNI Modified = (I − D) / D · ค่าเฉลี่ยทุกข้อ ={' '}
                <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                  {avgPNI.toFixed(3)}
                </span>
              </p>
            </div>
            <PrintSectionButton targetId="pni-chart-card" />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSubFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                subFilter === 'all'
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
              }`}
            >
              ทั้งหมด (94)
            </button>
            {NEEDS_SUB_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubFilter(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  subFilter === t.id
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
                }`}
              >
                {t.shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[300px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topChartData} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip decimals={3} />} />
              <ReferenceLine y={avgPNI} stroke="#D97706" strokeDasharray="4 4" label={{ value: 'เฉลี่ยรวม', fontSize: 10, fill: '#D97706', position: 'right' }} />
              <Bar dataKey="PNI" name="PNI Modified" fill="#1D4ED8" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Sortable Table */}
      <div id="pni-table-card" className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">
              ตารางจัดลำดับความสำคัญรายข้อ ({filtered.length} ข้อ)
            </h3>
            <PrintSectionButton targetId="pni-table-card" />
          </div>
          <div className="no-print flex items-center gap-2 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B]" />
            <span className="text-[#64748B]">เรียงตาม:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] font-medium focus:outline-none focus:border-[#1D4ED8]"
            >
              <option value="pni">ค่า PNI สูง → ต่ำ</option>
              <option value="gap">ช่องว่าง (I − D) สูง → ต่ำ</option>
              <option value="meanI">ความคาดหวัง (I) สูง → ต่ำ</option>
              <option value="meanD">สภาพปัจจุบัน (D) ต่ำ → สูง</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#475569]">
                <th className="px-4 py-3 text-center w-14">อันดับ</th>
                <th className="px-4 py-3 w-20">รหัส</th>
                <th className="px-4 py-3">รายการความต้องการจำเป็น</th>
                <th className="px-4 py-3 text-right w-20">N</th>
                <th className="px-4 py-3 text-right w-24">D เฉลี่ย</th>
                <th className="px-4 py-3 text-right w-24">I เฉลี่ย</th>
                <th className="px-4 py-3 text-right w-24">I − D</th>
                <th className="px-4 py-3 text-right w-28">PNI Modified</th>
                <th className="px-4 py-3 w-40">ระดับความเร่งด่วน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-3 text-center font-semibold tabular-nums text-[#0B1F3A]">
                    {item.rank}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                    {item.code}
                  </td>
                  <td className="px-4 py-3 text-[#0F172A] leading-snug">
                    {item.statement}
                    {item.groupTitle && (
                      <span className="block text-[11px] text-[#64748B] mt-0.5">
                        {item.groupTitle}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#64748B]">{item.n}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#475569]">
                    {item.meanD.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-medium text-[#1D4ED8]">
                    {item.meanI.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#334155]">
                    {item.gap >= 0 ? `+${item.gap.toFixed(2)}` : item.gap.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-[#0B1F3A]">
                    {item.pniModified.toFixed(3)}
                  </td>
                  <td className="px-4 py-3">
                    {item.isTopPriority ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEF2F2] text-[#DC2626] text-[11px] font-semibold whitespace-nowrap">
                        <AlertTriangle className="w-3 h-3" />
                        เร่งพัฒนาสูงสุด (Top Priority)
                      </span>
                    ) : item.pniModified >= avgPNI ? (
                      <span className="text-xs font-medium text-[#D97706] whitespace-nowrap">
                        สูงกว่าค่าเฉลี่ย
                      </span>
                    ) : (
                      <span className="text-xs text-[#64748B] whitespace-nowrap">ปกติ / ติดตามผล</span>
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
