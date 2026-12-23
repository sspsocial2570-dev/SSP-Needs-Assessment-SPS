/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useState } from 'react';
import { QrCode } from 'lucide-react';
import { APP_CONFIG } from './config/appConfig';
import { testFirestoreConnection } from './lib/firebase';
import type { AppMode } from './types/survey';
import { ErrorBoundary } from './components/ErrorBoundary';
import { QRCodeModal } from './components/QRCodeModal';
import { SurveyWizard } from './components/survey/SurveyWizard';
import { AnalyticsDashboard } from './components/dashboard/AnalyticsDashboard';

export default function App() {
  const [mode, setMode] = useState<AppMode>('survey');
  const [qrOpen, setQrOpen] = useState(false);
  const [refreshSignal, setRefreshSignal] = useState(0);

  useEffect(() => {
    testFirestoreConnection();
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        {/* Clean 3-Zone Single-Line Top Bar */}
        <header className="no-print sticky top-0 z-40 bg-[#0B1F3A] text-white border-b border-white/10 h-[57px]">
          <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
            {/* Zone 1: Single-line brand wordmark */}
            <button
              type="button"
              onClick={() => setMode('survey')}
              className="font-heading text-sm sm:text-base font-semibold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
            >
              SSP ศีขรภูมิพิสัย
            </button>

            {/* Zone 2: Clean text mode navigation */}
            <nav className="flex items-center gap-4 sm:gap-7 h-full text-xs sm:text-sm font-medium">
              <button
                type="button"
                onClick={() => setMode('survey')}
                className={`h-full inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'survey'
                    ? 'border-[#60A5FA] text-white'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                แบบประเมินนักเรียน
              </button>
              <button
                type="button"
                onClick={() => setMode('dashboard')}
                className={`h-full inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'dashboard'
                    ? 'border-[#60A5FA] text-white'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                แดชบอร์ดครู
              </button>
            </nav>

            {/* Zone 3: Single primary action */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">QR Code</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main View */}
        <div className="flex-1">
          {mode === 'survey' ? (
            <SurveyWizard
              onSubmitted={() => setRefreshSignal((n) => n + 1)}
              onGoDashboard={() => setMode('dashboard')}
            />
          ) : (
            <AnalyticsDashboard
              refreshSignal={refreshSignal}
              onOpenQR={() => setQrOpen(true)}
              onBackToSurvey={() => setMode('survey')}
            />
          )}
        </div>

        {/* Quiet Footer */}
        <footer className="no-print border-t border-[#E2E8F0] bg-white py-5 px-4 sm:px-6 text-center text-xs text-[#64748B]">
          <p>
            {APP_CONFIG.programName} · {APP_CONFIG.schoolName} · {APP_CONFIG.officeName}
          </p>
        </footer>

        <QRCodeModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />
      </div>
    </ErrorBoundary>
  );
}
