import { Check, AlertCircle } from 'lucide-react';
import type { SurveyOption } from '../../types/survey';
import { LIKERT_LABELS } from '../../data/surveySchema';

interface SingleChoiceGroupProps {
  name: string;
  options: SurveyOption[];
  value: string;
  onChange: (val: string) => void;
  otherValue?: string;
  onOtherChange?: (val: string) => void;
  columns?: 1 | 2 | 3;
}

export function SingleChoiceGroup({
  options,
  value,
  onChange,
  otherValue = '',
  onOtherChange,
  columns = 2,
}: SingleChoiceGroupProps) {
  const gridCols =
    columns === 1
      ? 'grid-cols-1'
      : columns === 3
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div className="space-y-3">
      <div className={`grid ${gridCols} gap-2.5`}>
        {options.map((opt) => {
          const selected = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(selected ? '' : opt.id)}
              className={`min-h-[46px] w-full text-left px-4 py-3 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                selected
                  ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0B1F3A] shadow-xs'
                  : 'bg-white border-[#E2E8F0] text-[#334155] hover:border-[#BFDBFE] hover:bg-[#F8FAFC]'
              }`}
              aria-pressed={selected}
            >
              <span
                className={`mt-0.5 w-4 h-4 rounded-full border shrink-0 flex items-center justify-center transition-colors ${
                  selected ? 'border-[#1D4ED8] bg-[#1D4ED8]' : 'border-[#94A3B8] bg-white'
                }`}
              >
                {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
              </span>
              <span className="flex-1 min-w-0">
                <span className={`block text-sm leading-snug ${selected ? 'font-medium text-[#0B1F3A]' : ''}`}>
                  {opt.label}
                </span>
                {opt.description && (
                  <span className="block text-xs text-[#64748B] mt-0.5">{opt.description}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {options.some((o) => o.hasOtherInput && value === o.id) && onOtherChange && (
        <div className="pt-1">
          <input
            type="text"
            value={otherValue}
            onChange={(e) => onOtherChange(e.target.value)}
            placeholder="โปรดระบุรายละเอียดเพิ่มเติม..."
            className="w-full px-4 py-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/40 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            maxLength={200}
          />
        </div>
      )}
    </div>
  );
}

interface MultiChoiceGroupProps {
  options: SurveyOption[];
  values: string[];
  onChange: (vals: string[]) => void;
  maxSelect?: number;
  otherValue?: string;
  onOtherChange?: (val: string) => void;
  columns?: 1 | 2;
}

export function MultiChoiceGroup({
  options,
  values,
  onChange,
  maxSelect,
  otherValue = '',
  onOtherChange,
  columns = 2,
}: MultiChoiceGroupProps) {
  const hasExclusiveSelected = values.some((v) => options.find((o) => o.id === v)?.exclusive);
  const reachedLimit = typeof maxSelect === 'number' && values.length >= maxSelect && !hasExclusiveSelected;

  const handleToggle = (opt: SurveyOption) => {
    const isSelected = values.includes(opt.id);
    if (isSelected) {
      onChange(values.filter((v) => v !== opt.id));
      return;
    }

    if (opt.exclusive) {
      // Exclusive clears all other selections automatically
      onChange([opt.id]);
      return;
    }

    // Selecting non-exclusive clears any exclusive option
    const nonExclusive = values.filter((v) => !options.find((o) => o.id === v)?.exclusive);
    if (typeof maxSelect === 'number' && nonExclusive.length >= maxSelect) {
      return; // Prevent exceeding choice limit
    }
    onChange([...nonExclusive, opt.id]);
  };

  return (
    <div className="space-y-3">
      {typeof maxSelect === 'number' && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span
            className={`font-medium tabular-nums ${
              reachedLimit ? 'text-[#D97706]' : 'text-[#64748B]'
            }`}
          >
            เลือกแล้ว {values.length} / {maxSelect} ข้อ
          </span>
          {reachedLimit && (
            <span className="inline-flex items-center gap-1 text-[#D97706] font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              ครบโควตาที่กำหนดแล้ว (กดซ้ำเพื่อเปลี่ยนข้อ)
            </span>
          )}
        </div>
      )}

      <div className={`grid grid-cols-1 ${columns === 2 ? 'sm:grid-cols-2' : ''} gap-2.5`}>
        {options.map((opt) => {
          const selected = values.includes(opt.id);
          const disabledByLimit = !selected && !opt.exclusive && reachedLimit;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={disabledByLimit}
              onClick={() => handleToggle(opt)}
              className={`min-h-[46px] w-full text-left px-4 py-3 rounded-xl border transition-all flex items-start gap-3 ${
                selected
                  ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0B1F3A] cursor-pointer'
                  : disabledByLimit
                    ? 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed opacity-70'
                    : 'bg-white border-[#E2E8F0] text-[#334155] hover:border-[#BFDBFE] hover:bg-[#F8FAFC] cursor-pointer'
              }`}
              aria-pressed={selected}
            >
              <span
                className={`mt-0.5 w-4 h-4 rounded-md border shrink-0 flex items-center justify-center transition-colors ${
                  selected ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white' : 'border-[#94A3B8] bg-white'
                }`}
              >
                {selected && <Check className="w-3 h-3 stroke-[3]" />}
              </span>
              <span className="flex-1 min-w-0 text-sm leading-snug">
                <span className={selected ? 'font-medium text-[#0B1F3A]' : ''}>{opt.label}</span>
                {opt.exclusive && (
                  <span className="block text-[11px] text-[#64748B] mt-0.5">
                    ตัวเลือกเฉพาะ (ล้างข้ออื่นอัตโนมัติ)
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {options.some((o) => o.hasOtherInput && values.includes(o.id)) && onOtherChange && (
        <div className="pt-1">
          <input
            type="text"
            value={otherValue}
            onChange={(e) => onOtherChange(e.target.value)}
            placeholder="โปรดระบุรายละเอียดเพิ่มเติม..."
            className="w-full px-4 py-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/40 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            maxLength={200}
          />
        </div>
      )}
    </div>
  );
}

interface LikertScaleButtonsProps {
  value: number | null;
  onChange: (score: number | null) => void;
  tone?: 'navy' | 'royal' | 'slate';
  label?: string;
  showTextCaption?: boolean;
}

export function LikertScaleButtons({
  value,
  onChange,
  tone = 'royal',
  label,
  showTextCaption = false,
}: LikertScaleButtonsProps) {
  const activeStyles =
    tone === 'slate'
      ? 'bg-[#334155] border-[#334155] text-white'
      : tone === 'navy'
        ? 'bg-[#0B1F3A] border-[#0B1F3A] text-white'
        : 'bg-[#1D4ED8] border-[#1D4ED8] text-white';

  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#334155]">{label}</span>
          {value !== null && (
            <span className="text-[11px] font-medium text-[#64748B] tabular-nums">
              {LIKERT_LABELS[value]?.full}
            </span>
          )}
        </div>
      )}
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(active ? null : num)}
              className={`min-h-[44px] rounded-xl border text-sm font-semibold tabular-nums transition-all cursor-pointer flex flex-col items-center justify-center ${
                active
                  ? `${activeStyles} shadow-xs`
                  : 'bg-white border-[#E2E8F0] text-[#334155] hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/60'
              }`}
              aria-label={`คะแนน ${num} ${LIKERT_LABELS[num].short}`}
              aria-pressed={active}
            >
              <span>{num}</span>
              {showTextCaption && (
                <span className={`text-[10px] font-normal mt-0.5 ${active ? 'text-white/90' : 'text-[#64748B]'}`}>
                  {LIKERT_LABELS[num].short}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
