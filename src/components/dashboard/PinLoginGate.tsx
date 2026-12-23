import { useState, type FormEvent } from 'react';
import { Lock, ArrowRight, ArrowLeft, Eye, EyeOff, User } from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';

interface PinLoginGateProps {
  onUnlock: () => void;
  onBackToSurvey: () => void;
}

export function PinLoginGate({ onUnlock, onBackToSurvey }: PinLoginGateProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (
      username.trim() === APP_CONFIG.adminUsername &&
      password.trim() === APP_CONFIG.adminPassword
    ) {
      setError('');
      onUnlock();
    } else {
      setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F8FAFC] flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-semibold text-[#0B1F3A]">
              เข้าสู่ระบบหลังบ้าน (ผู้ดูแลระบบ)
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
              ระบบประมวลผลและวิเคราะห์ความต้องการจำเป็น (PNI Modified) · {APP_CONFIG.schoolName}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-username" className="block text-sm font-medium text-[#0F172A]">
              ชื่อผู้ใช้ (Username)
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                autoFocus
                maxLength={40}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
                placeholder="กรอกชื่อผู้ใช้"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0B1F3A] focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-sm font-medium text-[#0F172A]">
              รหัสผ่าน (Password)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                maxLength={40}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="กรอกรหัสผ่าน"
                className="w-full pl-10 pr-11 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0B1F3A] focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0B1F3A] p-1 cursor-pointer"
                aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && <p className="text-xs text-[#DC2626] font-medium pt-0.5">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            เข้าสู่ระบบหลังบ้าน
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#E2E8F0] flex flex-col gap-3">
          <p className="text-[11px] text-[#64748B] text-center leading-relaxed">
            หากต้องการซิงก์ข้อมูลจากคลาวด์ Firebase สามารถลงชื่อเข้าใช้ด้วยบัญชี Google ของผู้ดูแลระบบได้ภายในแดชบอร์ด
          </p>
          <button
            type="button"
            onClick={onBackToSurvey}
            className="text-xs text-[#64748B] hover:text-[#0B1F3A] inline-flex items-center justify-center gap-1 pt-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            กลับไปยังหน้าทำแบบประเมินนักเรียน
          </button>
        </div>
      </div>
    </div>
  );
}
