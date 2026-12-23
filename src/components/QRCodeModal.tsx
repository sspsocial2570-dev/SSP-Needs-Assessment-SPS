import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Copy, Check, QrCode, ExternalLink } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QRCodeModal({ isOpen, onClose }: QRCodeModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const surveyUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(surveyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = surveyUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 relative shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          aria-label="ปิดหน้าต่าง QR Code"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#1D4ED8]">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h2 id="qr-modal-title" className="font-heading text-lg font-semibold text-[#0B1F3A]">
              QR Code แบบประเมินสำหรับนักเรียน
            </h2>
            <p className="text-xs text-[#64748B]">{APP_CONFIG.schoolName} · แผนสังคมศาสตร์ (SSP)</p>
          </div>
        </div>

        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 flex flex-col items-center justify-center my-5">
          <div className="bg-white p-4 rounded-xl border border-[#E2E8F0]">
            <QRCodeSVG
              value={surveyUrl || 'https://ssp-survey.school'}
              size={200}
              level="H"
              fgColor="#0B1F3A"
              bgColor="#FFFFFF"
            />
          </div>
          <p className="text-sm font-medium text-[#0B1F3A] mt-4 text-center">
            สแกนด้วยกล้องมือถือเพื่อเริ่มตอบแบบประเมินทันที
          </p>
          <p className="text-xs text-[#64748B] mt-1 text-center">
            ไม่ต้องเข้าสู่ระบบ · รองรับหน้าจอมือถือทุกขนาด
          </p>
        </div>

        <div className="space-y-2.5">
          <label className="text-xs font-medium text-[#334155] block">ลิงก์หน้าแบบประเมิน</label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={surveyUrl}
              className="flex-1 min-w-0 px-3 py-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#334155] font-mono focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                copied
                  ? 'bg-[#0D9488] text-white'
                  : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'คัดลอกแล้ว' : 'คัดลอกลิงก์'}
            </button>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
          <span>ใช้สำหรับฉายโปรเจกเตอร์หน้าห้องเรียน</span>
          <span className="inline-flex items-center gap-1 text-[#1D4ED8] font-medium">
            <ExternalLink className="w-3.5 h-3.5" />
            Mobile-First
          </span>
        </div>
      </div>
    </div>
  );
}
