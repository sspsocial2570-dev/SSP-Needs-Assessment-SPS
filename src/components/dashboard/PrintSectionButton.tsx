import { Printer } from 'lucide-react';

interface PrintSectionButtonProps {
  targetId: string;
  label?: string;
}

/**
 * Triggers a focused browser print showing ONLY the targeted DOM element
 * (plus the formal print header marked with `print-keep`).
 */
export function triggerFocusedPrint(targetId: string): void {
  const el = document.getElementById(targetId);
  if (!el) {
    window.print();
    return;
  }

  document.querySelectorAll('.print-selected').forEach((node) => {
    node.classList.remove('print-selected');
  });

  document.body.classList.add('print-focused-mode');
  el.classList.add('print-selected');

  // Keep any ancestor that wraps the selected item visible in print
  const cleanup = () => {
    document.body.classList.remove('print-focused-mode');
    el.classList.remove('print-selected');
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);
  window.setTimeout(() => {
    window.print();
    // Fallback cleanup in case afterprint does not fire in some iframes
    window.setTimeout(cleanup, 1200);
  }, 60);
}

export function PrintSectionButton({ targetId, label = 'พิมพ์จุดนี้' }: PrintSectionButtonProps) {
  return (
    <button
      type="button"
      onClick={() => triggerFocusedPrint(targetId)}
      className="no-print shrink-0 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#BFDBFE] text-[11px] font-medium text-[#475569] hover:text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer transition-colors"
      title={label}
    >
      <Printer className="w-3 h-3" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
