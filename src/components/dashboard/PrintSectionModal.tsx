import { useState } from 'react';
import { Check, Printer, X } from 'lucide-react';
import type { DashboardTab } from './AnalyticsDashboard';

export type PrintPeriodChoice = 'current' | 'all' | 'pre' | 'post';

export interface PrintSectionOption {
  id: DashboardTab;
  label: string;
  desc: string;
}

const SECTION_OPTIONS: PrintSectionOption[] = [
  { id: 'overview', label: 'ภาพรวมผู้บริหาร & KPI', desc: 'ตัวชี้วัดหลัก กราฟ D vs I 5 ด้าน และ Top 5 PNI' },
  { id: 'pni', label: 'วิเคราะห์ PNI Modified (94 ข้อ)', desc: 'ตารางจัดลำดับความสำคัญรายข้อและกราฟแท่ง' },
  { id: 'courses', label: 'รายวิชาเพิ่มเติม (31 วิชา)', desc: 'อันดับโหวต 5 วิชาโปรด และค่าเฉลี่ยความต้องการ' },
  { id: 'demographics', label: 'ผู้เรียน & เป้าหมาย (ตอนที่ 1)', desc: 'บริบทครอบครัว สาระที่ชอบ/ไม่ชอบ คณะ และอาชีพ' },
  { id: 'prepost', label: 'เปรียบเทียบก่อน–หลังแนะแนว', desc: 'ผลจับคู่รายบุคคล (Pair Key) และการเปลี่ยนแปลง' },
  { id: 'readiness', label: 'ความพร้อม & ข้อเสนอแนะ', desc: 'ช่วงเวลา สัดส่วนคะแนน ตอนที่ 4–5 และเหตุผล 5.3' },
];

interface PrintSectionModalProps {
  open: boolean;
  activeTab: DashboardTab;
  currentRoundLabel: string;
  onClose: () => void;
  onPrintSelected: (sections: DashboardTab[], period: PrintPeriodChoice) => void;
}

export function PrintSectionModal({
  open,
  activeTab,
  currentRoundLabel,
  onClose,
  onPrintSelected,
}: PrintSectionModalProps) {
  const [selected, setSelected] = useState<DashboardTab[]>([activeTab]);
  const [period, setPeriod] = useState<PrintPeriodChoice>('current');

  if (!open) return null;

  const toggle = (id: DashboardTab) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleConfirm = () => {
    if (selected.length === 0) return;
    onPrintSelected(selected, period);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-[#0B1F3A]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-modal-title"
    >
      <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="print-modal-title" className="font-heading text-lg font-semibold text-[#0B1F3A]">
              เลือกพิมพ์รายงานเฉพาะจุด / เฉพาะช่วง
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              เลือกหัวข้อและช่วงเวลาที่ต้องการพิมพ์ หรือบันทึกเป็นไฟล์ PDF
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0B1F3A] cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Period selection */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#0B1F3A]">1. เลือกช่วงเวลาการประเมิน</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {(
              [
                { value: 'current', label: `ตามที่เลือกอยู่ (${currentRoundLabel})` },
                { value: 'all', label: 'ภาพรวมทั้งหมด (Pre + Post)' },
                { value: 'pre', label: 'เฉพาะช่วงก่อนแนะแนว (Pre)' },
                { value: 'post', label: 'เฉพาะช่วงหลังแนะแนว (Post)' },
              ] as { value: PrintPeriodChoice; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPeriod(opt.value)}
                className={`px-3 py-2.5 rounded-xl border text-left font-medium transition-colors cursor-pointer ${
                  period === opt.value
                    ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#BFDBFE]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sections selection */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#0B1F3A]">2. เลือกหัวข้อที่ต้องการพิมพ์</p>
            <div className="flex items-center gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setSelected(SECTION_OPTIONS.map((s) => s.id))}
                className="text-[#1D4ED8] hover:underline cursor-pointer"
              >
                เลือกทั้งหมด
              </button>
              <span className="text-[#CBD5E1]">|</span>
              <button
                type="button"
                onClick={() => setSelected([activeTab])}
                className="text-[#64748B] hover:text-[#0B1F3A] cursor-pointer"
              >
                เฉพาะหน้านี้
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {SECTION_OPTIONS.map((opt) => {
              const checked = selected.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggle(opt.id)}
                  className={`w-full text-left p-3 rounded-xl border flex items-start gap-3 transition-colors cursor-pointer ${
                    checked
                      ? 'bg-[#EFF6FF]/70 border-[#2563EB]'
                      : 'bg-white border-[#E2E8F0] hover:border-[#BFDBFE]'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded border shrink-0 flex items-center justify-center ${
                      checked ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white' : 'border-[#94A3B8] bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-[#0B1F3A]">{opt.label}</span>
                    <span className="block text-[11px] text-[#64748B] mt-0.5">{opt.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={selected.length === 0}
            onClick={handleConfirm}
            className={`px-5 py-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 ${
              selected.length === 0
                ? 'bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                : 'bg-[#0B1F3A] text-white hover:bg-[#0F2A56] cursor-pointer'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            พิมพ์ที่เลือก ({selected.length} หัวข้อ)
          </button>
        </div>
      </div>
    </div>
  );
}
