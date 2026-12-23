import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  LayoutDashboard,
  Target,
  BookOpenCheck,
  Users,
  GitCompare,
  MessageSquareText,
  Download,
  Printer,
  QrCode,
  Database,
  Trash2,
  Lock,
  Cloud,
  RefreshCw,
  LogOut,
  LogIn,
  Layers,
  Clock,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { auth, signInWithGoogle, signOutGoogle } from '../../lib/firebase';
import {
  exportSubmissionsToCSV,
  fetchCloudSubmissions,
  getDemoEnabledPreference,
  loadLocalSubmissions,
  mergeSubmissions,
  setDemoEnabledPreference,
} from '../../services/storage';
import {
  computePNIItems,
  computePrePostPairs,
  filterSubmissions,
} from '../../utils/analytics';
import type { AnalyticsFilterState, SurveySubmission } from '../../types/survey';
import { PinLoginGate } from './PinLoginGate';
import { DashboardOverview } from './DashboardOverview';
import { DashboardPNI } from './DashboardPNI';
import { DashboardCourses } from './DashboardCourses';
import { DashboardDemographics } from './DashboardDemographics';
import { DashboardPrePost } from './DashboardPrePost';
import { DashboardReadiness } from './DashboardReadiness';
import { PrintSectionModal, type PrintPeriodChoice } from './PrintSectionModal';

export type DashboardTab =
  | 'overview'
  | 'pni'
  | 'courses'
  | 'demographics'
  | 'prepost'
  | 'readiness';

interface AnalyticsDashboardProps {
  refreshSignal: number;
  onOpenQR: () => void;
  onBackToSurvey: () => void;
}

const SIDEBAR_ITEMS: { id: DashboardTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'ภาพรวมผู้บริหาร', icon: LayoutDashboard },
  { id: 'pni', label: 'วิเคราะห์ PNI Modified', icon: Target },
  { id: 'courses', label: 'รายวิชาเพิ่มเติม (31)', icon: BookOpenCheck },
  { id: 'demographics', label: 'ผู้เรียน & เป้าหมาย', icon: Users },
  { id: 'prepost', label: 'เปรียบเทียบก่อน–หลัง', icon: GitCompare },
  { id: 'readiness', label: 'ความพร้อม & ข้อเสนอ', icon: MessageSquareText },
];

export function AnalyticsDashboard({
  refreshSignal,
  onOpenQR,
  onBackToSurvey,
}: AnalyticsDashboardProps) {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(APP_CONFIG.storageKeys.dashboardUnlocked) === 'true';
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [includeDemo, setIncludeDemo] = useState<boolean>(() => getDemoEnabledPreference());
  const [cloudItems, setCloudItems] = useState<SurveySubmission[]>([]);
  const [localItems, setLocalItems] = useState<SurveySubmission[]>(() => loadLocalSubmissions());
  const [user, setUser] = useState<User | null>(null);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncNote, setSyncNote] = useState<string | null>(null);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [printBundle, setPrintBundle] = useState<{
    sections: DashboardTab[];
    period: PrintPeriodChoice;
  } | null>(null);

  const [filters, setFilters] = useState<AnalyticsFilterState>({
    round: 'all',
    gradeGroup: 'all',
    gender: 'all',
    gpax: 'all',
    includeDemo,
  });

  useEffect(() => {
    setFilters((prev) => ({ ...prev, includeDemo }));
  }, [includeDemo]);

  useEffect(() => {
    setLocalItems(loadLocalSubmissions());
  }, [refreshSignal]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsub;
  }, []);

  const syncFromCloud = async () => {
    if (!auth.currentUser) return;
    setSyncLoading(true);
    setSyncNote(null);
    try {
      const result = await fetchCloudSubmissions();
      if (result.authorized) {
        setCloudItems(result.items);
        setSyncNote(`ซิงก์ข้อมูลคลาวด์สำเร็จ (${result.items.length} ชุด)`);
      } else {
        setSyncNote(result.errorMessage || 'กรุณาลงชื่อเข้าใช้ด้วยบัญชีครูผู้ดูแล');
      }
    } catch {
      setSyncNote('ไม่สามารถโหลดข้อมูลคลาวด์ได้ชั่วคราว');
    } finally {
      setSyncLoading(false);
    }
  };

  useEffect(() => {
    if (unlocked && user) {
      syncFromCloud();
    }
  }, [unlocked, user]);

  const handleUnlock = () => {
    setUnlocked(true);
    try {
      sessionStorage.setItem(APP_CONFIG.storageKeys.dashboardUnlocked, 'true');
    } catch {
      // ignore
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    try {
      sessionStorage.removeItem(APP_CONFIG.storageKeys.dashboardUnlocked);
    } catch {
      // ignore
    }
  };

  const handleToggleDemo = () => {
    const next = !includeDemo;
    setIncludeDemo(next);
    setDemoEnabledPreference(next);
  };

  const handleGoogleLogin = async () => {
    setSyncNote(null);
    try {
      await signInWithGoogle();
    } catch {
      setSyncNote('ยกเลิกการเข้าสู่ระบบ Google หรือหน้าต่างถูกบล็อก');
    }
  };

  const allMerged = useMemo(
    () => mergeSubmissions(cloudItems, localItems, includeDemo),
    [cloudItems, localItems, includeDemo],
  );

  // Base filtered set (ignoring round filter) so period counters stay accurate
  const baseWithoutRound = useMemo(
    () => filterSubmissions(allMerged, { ...filters, round: 'all', includeDemo }),
    [allMerged, filters, includeDemo],
  );
  const totalPreCount = useMemo(
    () => baseWithoutRound.filter((i) => i.round === 'pre').length,
    [baseWithoutRound],
  );
  const totalPostCount = useMemo(
    () => baseWithoutRound.filter((i) => i.round === 'post').length,
    [baseWithoutRound],
  );
  const matchedPairsAll = useMemo(() => computePrePostPairs(baseWithoutRound), [baseWithoutRound]);

  const filteredItems = useMemo(
    () => filterSubmissions(allMerged, { ...filters, includeDemo }),
    [allMerged, filters, includeDemo],
  );
  const pniItems = useMemo(() => computePNIItems(filteredItems), [filteredItems]);
  const pairs = useMemo(() => computePrePostPairs(baseWithoutRound), [baseWithoutRound]);

  // Custom print bundle calculations
  const printEffectiveRound: AnalyticsFilterState['round'] =
    printBundle?.period && printBundle.period !== 'current'
      ? printBundle.period
      : filters.round;

  const printItems = useMemo(() => {
    if (!printBundle) return filteredItems;
    return filterSubmissions(allMerged, {
      ...filters,
      round: printEffectiveRound,
      includeDemo,
    });
  }, [printBundle, filteredItems, allMerged, filters, printEffectiveRound, includeDemo]);

  const printPniItems = useMemo(() => computePNIItems(printItems), [printItems]);
  const printPairs = useMemo(() => computePrePostPairs(baseWithoutRound), [baseWithoutRound]);

  const handlePrintSelected = (sections: DashboardTab[], period: PrintPeriodChoice) => {
    setPrintModalOpen(false);
    setPrintBundle({ sections, period });
    const cleanup = () => {
      setPrintBundle(null);
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(cleanup, 1500);
    }, 180);
  };

  if (!unlocked) {
    return <PinLoginGate onUnlock={handleUnlock} onBackToSurvey={onBackToSurvey} />;
  }

  const realCount = mergeSubmissions(cloudItems, localItems, false).length;
  const roundLabel =
    filters.round === 'pre'
      ? 'ช่วงก่อนรับข้อมูลแนะแนว (Pre)'
      : filters.round === 'post'
        ? 'ช่วงหลังรับข้อมูลแนะแนว (Post)'
        : 'ภาพรวมทั้งหมด (ก่อน + หลังแนะแนว)';
  const printRoundLabel =
    printEffectiveRound === 'pre'
      ? 'ช่วงก่อนรับข้อมูลแนะแนว (Pre)'
      : printEffectiveRound === 'post'
        ? 'ช่วงหลังรับข้อมูลแนะแนว (Post)'
        : 'ภาพรวมทั้งหมด (ก่อน + หลังแนะแนว)';

  const renderTabContent = (
    tab: DashboardTab,
    dataset: SurveySubmission[],
    pni: typeof pniItems,
    pairList: typeof pairs,
  ) => {
    switch (tab) {
      case 'overview':
        return (
          <DashboardOverview
            items={dataset}
            pniItems={pni}
            pairs={pairList}
            onGoToPNI={() => setActiveTab('pni')}
          />
        );
      case 'pni':
        return <DashboardPNI pniItems={pni} />;
      case 'courses':
        return <DashboardCourses items={dataset} />;
      case 'demographics':
        return <DashboardDemographics items={dataset} />;
      case 'prepost':
        return <DashboardPrePost pairs={pairList} />;
      case 'readiness':
        return <DashboardReadiness items={dataset} />;
    }
  };

  return (
    <div className="min-h-[calc(100vh-57px)] flex flex-col lg:flex-row bg-[#F8FAFC]">
      {/* Desktop Navy Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#0B1F3A] text-white p-5 justify-between min-h-[calc(100vh-57px)] sticky top-[57px] self-start h-[calc(100vh-57px)] overflow-y-auto">
        <div className="space-y-6">
          <div className="space-y-1 pb-4 border-b border-white/10">
            <p className="text-[11px] font-medium text-[#BFDBFE]">ระบบหลังบ้าน · ผู้ดูแล: social</p>
            <h2 className="font-heading text-base font-semibold text-white">
              แผนสังคมศาสตร์ (SSP)
            </h2>
            <p className="text-xs text-slate-300">{APP_CONFIG.schoolName}</p>
          </div>

          <nav className="space-y-1" aria-label="เมนูแดชบอร์ด">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={onOpenQR}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium cursor-pointer transition-colors"
          >
            <QrCode className="w-4 h-4" />
            แสดง QR Code ให้นักเรียนสแกน
          </button>

          <button
            type="button"
            onClick={handleLock}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 text-xs font-medium cursor-pointer transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            ออกจากระบบหลังบ้าน
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Formal Print-Only Header (always shown on printed output) */}
        <div className="hidden print:block border-b-2 border-[#0B1F3A] pb-3 mb-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#64748B]">
                {APP_CONFIG.schoolName} · {APP_CONFIG.officeName}
              </p>
              <h1 className="font-heading text-xl font-bold text-[#0B1F3A]">
                รายงานสรุปผลการประเมินแผนการเรียนสังคมศาสตร์ (SSP)
              </h1>
              <p className="text-xs text-[#334155] mt-1 tabular-nums">
                ช่วงข้อมูล: <strong>{printBundle ? printRoundLabel : roundLabel}</strong> ·
                ระดับชั้น: {filters.gradeGroup === 'all' ? 'ทุกระดับ (ม.1–ม.6)' : filters.gradeGroup} ·
                จำนวน {printBundle ? printItems.length : filteredItems.length} ชุด
              </p>
            </div>
            <div className="text-right text-[11px] text-[#64748B] tabular-nums">
              วันที่พิมพ์: {new Date().toLocaleDateString('th-TH')}
            </div>
          </div>
        </div>

        {/* If printing a custom multi-section bundle from modal */}
        {printBundle ? (
          <div className="space-y-8">
            {printBundle.sections.map((sectionId) => {
              const meta = SIDEBAR_ITEMS.find((i) => i.id === sectionId);
              return (
                <div key={sectionId} className="space-y-4">
                  <div className="border-l-4 border-[#1D4ED8] pl-3 py-0.5">
                    <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
                      {meta?.label}
                    </h2>
                  </div>
                  {renderTabContent(sectionId, printItems, printPniItems, printPairs)}
                </div>
              );
            })}
          </div>
        ) : (
          <>
            {/* Mobile Tab Strip */}
            <div className="no-print lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {SIDEBAR_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'bg-[#0B1F3A] text-white' : 'bg-white border border-[#E2E8F0] text-[#334155]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Header & Action Controls */}
            <header className="no-print flex flex-col xl:flex-row xl:items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#64748B]">
                  ข้อมูลจริงในระบบ {realCount} ชุด
                  {includeDemo && ' · กำลังรวมข้อมูลจำลอง 132 ชุด'}
                </p>
                <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[#0B1F3A] mt-0.5">
                  {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleDemo}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                    includeDemo
                      ? 'bg-[#FFFBEB] border border-[#FCD34D] text-[#B45309] hover:bg-[#FEF3C7]'
                      : 'bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {includeDemo ? <Trash2 className="w-3.5 h-3.5" /> : <Database className="w-3.5 h-3.5" />}
                  {includeDemo ? 'ล้างข้อมูลจำลอง' : 'โหลดข้อมูลจำลอง (132)'}
                </button>

                {user ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={syncFromCloud}
                      disabled={syncLoading}
                      className="px-3.5 py-2 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0D9488] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncLoading ? 'animate-spin' : ''}`} />
                      ซิงก์คลาวด์ ({cloudItems.length})
                    </button>
                    <button
                      type="button"
                      onClick={signOutGoogle}
                      className="px-2.5 py-2 rounded-xl border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#DC2626] text-xs cursor-pointer"
                      title={`ออกจากระบบ (${user.email})`}
                      aria-label="ออกจากระบบ Google"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    ซิงก์คลาวด์ (Google)
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => exportSubmissionsToCSV(filteredItems)}
                  className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  ส่งออก CSV
                </button>

                <button
                  type="button"
                  onClick={() => setPrintModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] hover:bg-[#DBEAFE] text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  พิมพ์เฉพาะจุด
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-[#0B1F3A] hover:bg-[#0F2A56] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  พิมพ์หน้านี้
                </button>
              </div>
            </header>

            {syncNote && (
              <div className="no-print px-4 py-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#0B1F3A] flex items-center gap-2">
                <Cloud className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                {syncNote}
              </div>
            )}

            {/* Clear Assessment Period / Phase Switcher */}
            <section className="no-print grid grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => {
                  setFilters((p) => ({ ...p, round: 'all' }));
                  if (activeTab === 'prepost') setActiveTab('overview');
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  filters.round === 'all' && activeTab !== 'prepost'
                    ? 'bg-[#0B1F3A] border-[#0B1F3A] text-white shadow-xs'
                    : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#BFDBFE]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] opacity-80">
                  <span>ภาพรวมทั้งหมด</span>
                  <Layers className="w-3.5 h-3.5" />
                </div>
                <p className="font-heading text-xl font-semibold tabular-nums mt-1">
                  {baseWithoutRound.length} ชุด
                </p>
                <p className="text-[11px] opacity-75 mt-0.5">รวมก่อน + หลังแนะแนว</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFilters((p) => ({ ...p, round: 'pre' }));
                  if (activeTab === 'prepost') setActiveTab('overview');
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  filters.round === 'pre' && activeTab !== 'prepost'
                    ? 'bg-[#334155] border-[#334155] text-white shadow-xs'
                    : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#BFDBFE]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] opacity-80">
                  <span>ช่วงที่ 1: ก่อนแนะแนว (Pre)</span>
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <p className="font-heading text-xl font-semibold tabular-nums mt-1">
                  {totalPreCount} ชุด
                </p>
                <p className="text-[11px] opacity-75 mt-0.5">ฐานความสนใจก่อนรับข้อมูล</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFilters((p) => ({ ...p, round: 'post' }));
                  if (activeTab === 'prepost') setActiveTab('overview');
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  filters.round === 'post' && activeTab !== 'prepost'
                    ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-xs'
                    : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#BFDBFE]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] opacity-80">
                  <span>ช่วงที่ 2: หลังแนะแนว (Post)</span>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <p className="font-heading text-xl font-semibold tabular-nums mt-1">
                  {totalPostCount} ชุด
                </p>
                <p className="text-[11px] opacity-75 mt-0.5">การตัดสินใจหลังแนะแนว</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFilters((p) => ({ ...p, round: 'all' }));
                  setActiveTab('prepost');
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  activeTab === 'prepost'
                    ? 'bg-[#0D9488] border-[#0D9488] text-white shadow-xs'
                    : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#99F6E4]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] opacity-80">
                  <span>จับคู่เปรียบเทียบ (Pre–Post)</span>
                  <GitCompare className="w-3.5 h-3.5" />
                </div>
                <p className="font-heading text-xl font-semibold tabular-nums mt-1">
                  {matchedPairsAll.length} คู่
                </p>
                <p className="text-[11px] opacity-75 mt-0.5">ดูการเปลี่ยนแปลงรายบุคคล</p>
              </button>
            </section>

            {/* Secondary Attribute Filters Toolbar */}
            <section className="no-print bg-white border border-[#E2E8F0] rounded-2xl p-4 flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold text-[#0B1F3A] mr-1">กรองเพิ่มเติม:</span>

              <select
                aria-label="ระดับชั้น"
                value={filters.gradeGroup}
                onChange={(e) => setFilters((p) => ({ ...p, gradeGroup: e.target.value as AnalyticsFilterState['gradeGroup'] }))}
                className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="all">ทุกระดับชั้น (ม.1–ม.6)</option>
                <option value="lower">เฉพาะ ม.ต้น (ม.1–ม.3)</option>
                <option value="upper">เฉพาะ ม.ปลาย (ม.4–ม.6)</option>
                <option value="ม.1">ม.1</option>
                <option value="ม.2">ม.2</option>
                <option value="ม.3">ม.3</option>
                <option value="ม.4">ม.4</option>
                <option value="ม.5">ม.5</option>
                <option value="ม.6">ม.6</option>
              </select>

              <select
                aria-label="เพศ"
                value={filters.gender}
                onChange={(e) => setFilters((p) => ({ ...p, gender: e.target.value }))}
                className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="all">ทุกเพศ</option>
                <option value="ชาย">ชาย</option>
                <option value="หญิง">หญิง</option>
                <option value="ไม่ต้องการระบุ">ไม่ต้องการระบุ</option>
              </select>

              <select
                aria-label="เกรดเฉลี่ยสะสม"
                value={filters.gpax}
                onChange={(e) => setFilters((p) => ({ ...p, gpax: e.target.value }))}
                className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="all">ทุกช่วง GPAX</option>
                <option value="3.50–4.00">3.50–4.00</option>
                <option value="3.00–3.49">3.00–3.49</option>
                <option value="2.50–2.99">2.50–2.99</option>
                <option value="ต่ำกว่า 2.50">ต่ำกว่า 2.50</option>
              </select>

              <span className="ml-auto inline-flex items-center gap-2 text-[#64748B] tabular-nums">
                <span className="px-2.5 py-1 rounded-md bg-[#EFF6FF] text-[#1D4ED8] font-medium">
                  {activeTab === 'prepost' ? 'เปรียบเทียบก่อน–หลัง' : roundLabel}
                </span>
                <span>
                  <strong className="text-[#0B1F3A]">{activeTab === 'prepost' ? pairs.length : filteredItems.length}</strong>{' '}
                  {activeTab === 'prepost' ? 'คู่' : 'ชุด'}
                </span>
              </span>
            </section>

            {/* Active View Content */}
            {(activeTab === 'prepost' ? pairs.length : filteredItems.length) === 0 ? (
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-12 text-center space-y-4">
                <Database className="w-10 h-10 text-[#94A3B8] mx-auto" />
                <div className="space-y-1">
                  <h3 className="font-heading text-lg font-semibold text-[#0B1F3A]">
                    ยังไม่มีข้อมูลที่ตรงกับตัวกรอง
                  </h3>
                  <p className="text-sm text-[#64748B]">
                    ลองปรับช่วงเวลา/ตัวกรองด้านบน กด “โหลดข้อมูลจำลอง (132)” เพื่อดูตัวอย่างกราฟ หรือซิงก์ข้อมูลจากคลาวด์
                  </p>
                </div>
                {!includeDemo && (
                  <button
                    type="button"
                    onClick={handleToggleDemo}
                    className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] cursor-pointer"
                  >
                    โหลดข้อมูลจำลอง (132 คน)
                  </button>
                )}
              </div>
            ) : (
              renderTabContent(activeTab, filteredItems, pniItems, pairs)
            )}
          </>
        )}
      </main>

      <PrintSectionModal
        open={printModalOpen}
        activeTab={activeTab}
        currentRoundLabel={roundLabel}
        onClose={() => setPrintModalOpen(false)}
        onPrintSelected={handlePrintSelected}
      />
    </div>
  );
}
