interface TooltipPayloadEntry {
  name?: string;
  value?: number;
  color?: string;
  payload?: Record<string, unknown>;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
  valueSuffix?: string;
  decimals?: number;
}

export function ChartTooltip({
  active,
  payload,
  label,
  valueSuffix = '',
  decimals = 2,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 shadow-lg text-xs max-w-[260px]">
      {label && <p className="font-semibold text-[#0B1F3A] mb-1.5 leading-snug">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const val = typeof entry.value === 'number' ? entry.value.toFixed(decimals) : entry.value;
          const pct =
            entry.payload && typeof entry.payload.pct === 'number'
              ? ` (${entry.payload.pct.toFixed(1)}%)`
              : '';
          return (
            <div key={idx} className="flex items-center justify-between gap-4 tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[#334155]">
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: entry.color || '#1D4ED8' }}
                />
                {entry.name}
              </span>
              <span className="font-semibold text-[#0F172A]">
                {val}
                {valueSuffix}
                {pct}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
