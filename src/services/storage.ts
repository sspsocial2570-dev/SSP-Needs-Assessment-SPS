import {
  collection,
  doc,
  setDoc,
  getDocs,
  deleteDoc,
  query,
  limit,
  orderBy,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { APP_CONFIG } from '../config/appConfig';
import {
  ALL_ELECTIVE_COURSES,
  NEEDS_ITEMS,
  buildPairKey,
  generateReferenceCode,
} from '../data/surveySchema';
import { getDemoSubmissions } from '../data/demoData';
import type {
  CourseRating,
  DIRating,
  GradeLevel,
  Part1Data,
  Part3Extras,
  Part4ReadinessData,
  Part5InterestData,
  SurveyDraft,
  SurveySubmission,
} from '../types/survey';

export function createEmptyPart3Extras(): Part3Extras {
  return {
    open31: '',
    open32: '',
    timeSlots32: [],
    open33: '',
    scoreRatio33: '',
    open34: '',
    open35: '',
  };
}

export function createEmptyDraft(): SurveyDraft {
  const today = new Date().toISOString().slice(0, 10);
  const part1: Part1Data = {
    gradeLevel: '',
    classroom: '',
    studentNumber: '',
    gender: '',
    gpax: '',
    socialGpa: '',
    familyOccupation: '',
    familyOccupationOther: '',
    decisionMaker: '',
    favoriteSubjects: [],
    favoriteStrands: [],
    favoriteStrandReasons: [],
    favoriteStrandReasonsOther: '',
    dislikedStrands: [],
    dislikedStrandReasons: [],
    dislikedStrandReasonsOther: '',
    learningProblems: [],
    learningProblemsOther: '',
    m3GoalAfterGrad: '',
    m3GoalAfterGradOther: '',
    m6GoalAfterGrad: '',
    m6GoalAfterGradOther: '',
    careerGroups: [],
    careerGroupsOther: '',
    futureCareers: [],
    futureCareersOther: '',
    targetFaculty: [],
    targetFacultyOther: '',
    admissionChannel: [],
    selectionFactors: [],
    selectionFactorsOther: '',
    programConcerns: [],
    programConcernsOther: '',
    m3TrackInterest: '',
    m3TrackInterestReason: '',
    m3SelectionReasons: [],
    m6CurrentTrack: '',
    m6CurrentTrackOther: '',
    m6WouldChooseSSP: '',
  };

  const part4Readiness: Part4ReadinessData = {
    difficultyLevel: '',
    difficultyLevelOther: '',
    curriculumSequence: '',
    foundationSubjects: [],
    deviceReadiness: [],
    deviceReadinessOther: '',
  };

  const part5Interest: Part5InterestData = {
    desiredHighlights: [],
    desiredHighlightsOther: '',
    feeReadiness: '',
    postGuidanceDecision: '',
    decisionReason: '',
  };

  return {
    consented: false,
    submittedDate: today,
    round: 'pre',
    currentStep: 0,
    part1,
    part2Courses: {},
    part2ExtraCourses: '',
    part3Needs: {},
    part3Extras: createEmptyPart3Extras(),
    part4Readiness,
    part5Interest,
    updatedAt: new Date().toISOString(),
  };
}

// ---- Draft Auto-save (localStorage) ----
const DRAFT_KEY = `${APP_CONFIG.storageKeys.draft}_pdf2`;
const SUBS_KEY = `${APP_CONFIG.storageKeys.submissions}_pdf2`;

export function loadSurveyDraft(): SurveyDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SurveyDraft>;
    const base = createEmptyDraft();
    return {
      ...base,
      ...parsed,
      part1: { ...base.part1, ...(parsed.part1 || {}) },
      part2Courses: { ...(parsed.part2Courses || {}) },
      part2ExtraCourses: typeof parsed.part2ExtraCourses === 'string' ? parsed.part2ExtraCourses : '',
      part3Needs: { ...(parsed.part3Needs || {}) },
      part3Extras: { ...base.part3Extras, ...(parsed.part3Extras || {}) },
      part4Readiness: { ...base.part4Readiness, ...(parsed.part4Readiness || {}) },
      part5Interest: { ...base.part5Interest, ...(parsed.part5Interest || {}) },
    };
  } catch {
    return null;
  }
}

export function saveSurveyDraft(draft: SurveyDraft): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, updatedAt: new Date().toISOString() }));
  } catch {
    // ignore
  }
}

export function clearSurveyDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

export function loadLocalSubmissions(): SurveySubmission[] {
  try {
    const raw = localStorage.getItem(SUBS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SurveySubmission[]) : [];
  } catch {
    return [];
  }
}

function saveLocalSubmission(submission: SurveySubmission): void {
  const existing = loadLocalSubmissions().filter((s) => s.referenceCode !== submission.referenceCode);
  existing.unshift(submission);
  try {
    localStorage.setItem(SUBS_KEY, JSON.stringify(existing.slice(0, 500)));
  } catch {
    // ignore
  }
}

export function getDemoEnabledPreference(): boolean {
  try {
    const raw = localStorage.getItem(APP_CONFIG.storageKeys.demoEnabled);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function setDemoEnabledPreference(enabled: boolean): void {
  try {
    localStorage.setItem(APP_CONFIG.storageKeys.demoEnabled, String(enabled));
  } catch {
    // ignore
  }
}

function clampStr(v: unknown, maxLen: number): string {
  return typeof v === 'string' ? v.trim().slice(0, maxLen) : '';
}

function sanitizeSubmissionForCloud(submission: SurveySubmission) {
  const safePart1: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(submission.part1)) {
    if (Array.isArray(v)) {
      safePart1[k] = v.slice(0, 15).map((item) => clampStr(item, 200));
    } else {
      safePart1[k] = clampStr(v, 240);
    }
  }

  const safePart2: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(submission.part2Courses)) {
    if (v && (typeof v.score === 'number' || v.unknown || v.top5)) {
      safePart2[k] = {
        score: typeof v.score === 'number' ? Math.max(1, Math.min(5, Math.round(v.score))) : null,
        unknown: Boolean(v.unknown),
        top5: Boolean(v.top5),
      };
    }
  }
  if (submission.part2ExtraCourses.trim()) {
    safePart2['__extra22__'] = clampStr(submission.part2ExtraCourses, 800);
  }

  const safePart3: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(submission.part3Needs)) {
    if (v && (typeof v.d === 'number' || typeof v.i === 'number')) {
      safePart3[k] = {
        d: typeof v.d === 'number' ? Math.max(1, Math.min(5, Math.round(v.d))) : null,
        i: typeof v.i === 'number' ? Math.max(1, Math.min(5, Math.round(v.i))) : null,
      };
    }
  }
  safePart3['__extras__'] = {
    open31: clampStr(submission.part3Extras.open31, 600),
    open32: clampStr(submission.part3Extras.open32, 600),
    timeSlots32: submission.part3Extras.timeSlots32.slice(0, 6).map((s) => clampStr(s, 120)),
    open33: clampStr(submission.part3Extras.open33, 600),
    scoreRatio33: clampStr(submission.part3Extras.scoreRatio33, 60),
    open34: clampStr(submission.part3Extras.open34, 600),
    open35: clampStr(submission.part3Extras.open35, 600),
  };

  const safePart4: Record<string, unknown> = {
    difficultyLevel: clampStr(submission.part4Readiness.difficultyLevel, 200),
    difficultyLevelOther: clampStr(submission.part4Readiness.difficultyLevelOther, 200),
    curriculumSequence: clampStr(submission.part4Readiness.curriculumSequence, 240),
    foundationSubjects: submission.part4Readiness.foundationSubjects.slice(0, 10).map((s) => clampStr(s, 160)),
    deviceReadiness: submission.part4Readiness.deviceReadiness.slice(0, 10).map((s) => clampStr(s, 160)),
    deviceReadinessOther: clampStr(submission.part4Readiness.deviceReadinessOther, 200),
  };

  const safePart5: Record<string, unknown> = {
    desiredHighlights: submission.part5Interest.desiredHighlights.slice(0, 5).map((s) => clampStr(s, 200)),
    desiredHighlightsOther: clampStr(submission.part5Interest.desiredHighlightsOther, 200),
    feeReadiness: clampStr(submission.part5Interest.feeReadiness, 160),
    postGuidanceDecision: clampStr(submission.part5Interest.postGuidanceDecision, 200),
    decisionReason: clampStr(submission.part5Interest.decisionReason, 600),
  };

  return {
    referenceCode: submission.referenceCode,
    pairKey: submission.pairKey,
    round: submission.round,
    submittedDate: submission.submittedDate,
    consented: true,
    gradeLevel: submission.gradeLevel,
    classroom: clampStr(submission.classroom, 20) || '1',
    studentNumber: submission.studentNumber.replace(/[^0-9]/g, '').slice(0, 10) || '0',
    part1: safePart1,
    part2Courses: safePart2,
    part3Needs: safePart3,
    part4Readiness: safePart4,
    part5Interest: safePart5,
    isDemo: false,
    createdAt: serverTimestamp(),
  };
}

export interface SubmitOutcome {
  submission: SurveySubmission;
  savedToCloud: boolean;
  savedToSheets: boolean;
  cloudNote?: string;
}

export async function submitSurveyDraft(draft: SurveyDraft): Promise<SubmitOutcome> {
  const grade = (draft.part1.gradeLevel || 'ม.3') as GradeLevel;
  const classroom = clampStr(draft.part1.classroom, 20) || '1';
  const studentNumber = draft.part1.studentNumber.replace(/[^0-9]/g, '').slice(0, 10) || '0';
  const referenceCode = generateReferenceCode();
  const docId = `sub_${referenceCode.replace(/[^A-Z0-9]/g, '')}`;
  const pairKey = buildPairKey(grade, classroom, studentNumber);
  const nowIso = new Date().toISOString();

  const submission: SurveySubmission = {
    id: docId,
    referenceCode,
    pairKey,
    round: draft.round,
    submittedDate: draft.submittedDate || nowIso.slice(0, 10),
    consented: true,
    gradeLevel: grade,
    classroom,
    studentNumber,
    part1: { ...draft.part1, gradeLevel: grade, classroom, studentNumber },
    part2Courses: { ...draft.part2Courses },
    part2ExtraCourses: draft.part2ExtraCourses,
    part3Needs: { ...draft.part3Needs },
    part3Extras: { ...draft.part3Extras },
    part4Readiness: { ...draft.part4Readiness },
    part5Interest: { ...draft.part5Interest },
    isDemo: false,
    source: 'local',
    createdAtIso: nowIso,
  };

  let savedToCloud = false;
  let cloudNote: string | undefined;

  try {
    const payload = sanitizeSubmissionForCloud(submission);
    await setDoc(doc(db, 'submissions', docId), payload);
    submission.source = 'firestore';
    savedToCloud = true;
  } catch (err) {
    cloudNote = err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อฐานข้อมูลคลาวด์ได้ชั่วคราว';
    console.warn('Firestore write fallback to localStorage:', cloudNote);
  }

  let savedToSheets = false;
  if (APP_CONFIG.googleSheetsWebAppUrl) {
    try {
      await fetch(APP_CONFIG.googleSheetsWebAppUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
      });
      savedToSheets = true;
    } catch {
      savedToSheets = false;
    }
  }

  saveLocalSubmission(submission);
  clearSurveyDraft();

  return { submission, savedToCloud, savedToSheets, cloudNote };
}

export async function fetchCloudSubmissions(): Promise<{
  items: SurveySubmission[];
  authorized: boolean;
  errorMessage?: string;
}> {
  if (!auth.currentUser) {
    return { items: [], authorized: false };
  }

  try {
    const q = query(collection(db, 'submissions'), orderBy('createdAt', 'desc'), limit(500));
    const snap = await getDocs(q);
    const items: SurveySubmission[] = [];
    const base = createEmptyDraft();
    snap.forEach((d) => {
      const data = d.data();
      const created = data.createdAt as Timestamp | undefined;
      const createdAtIso =
        created && typeof created.toDate === 'function'
          ? created.toDate().toISOString()
          : new Date().toISOString();

      const rawP2 = { ...(data.part2Courses || {}) } as Record<string, unknown>;
      const extra22 = typeof rawP2['__extra22__'] === 'string' ? rawP2['__extra22__'] : '';
      delete rawP2['__extra22__'];

      const rawP3 = { ...(data.part3Needs || {}) } as Record<string, unknown>;
      const rawExtras = rawP3['__extras__'] as Partial<Part3Extras> | undefined;
      delete rawP3['__extras__'];

      items.push({
        id: d.id,
        referenceCode: String(data.referenceCode || d.id),
        pairKey: String(data.pairKey || ''),
        round: data.round === 'post' ? 'post' : 'pre',
        submittedDate: String(data.submittedDate || createdAtIso.slice(0, 10)),
        consented: Boolean(data.consented),
        gradeLevel: (data.gradeLevel || 'ม.3') as GradeLevel,
        classroom: String(data.classroom || ''),
        studentNumber: String(data.studentNumber || ''),
        part1: { ...base.part1, ...((data.part1 || {}) as Partial<Part1Data>) },
        part2Courses: rawP2 as Record<string, CourseRating>,
        part2ExtraCourses: extra22,
        part3Needs: rawP3 as Record<string, DIRating>,
        part3Extras: { ...createEmptyPart3Extras(), ...(rawExtras || {}) },
        part4Readiness: { ...base.part4Readiness, ...((data.part4Readiness || {}) as Partial<Part4ReadinessData>) },
        part5Interest: { ...base.part5Interest, ...((data.part5Interest || {}) as Partial<Part5InterestData>) },
        isDemo: Boolean(data.isDemo),
        source: 'firestore',
        createdAtIso,
      });
    });
    return { items, authorized: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient')) {
      return {
        items: [],
        authorized: false,
        errorMessage: `บัญชีนี้ยังไม่มีสิทธิ์อ่านข้อมูลส่วนรวม (ต้องใช้บัญชีครูผู้ดูแล ${APP_CONFIG.adminEmail})`,
      };
    }
    handleFirestoreError(error, OperationType.LIST, 'submissions');
    return { items: [], authorized: false, errorMessage: msg };
  }
}

export async function deleteCloudSubmission(submissionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'submissions', submissionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `submissions/${submissionId}`);
  }
}

export function mergeSubmissions(
  cloudItems: SurveySubmission[],
  localItems: SurveySubmission[],
  includeDemo: boolean,
): SurveySubmission[] {
  const map = new Map<string, SurveySubmission>();
  for (const item of localItems) map.set(item.referenceCode, item);
  for (const item of cloudItems) map.set(item.referenceCode, item);
  const realItems = Array.from(map.values()).sort((a, b) =>
    b.createdAtIso.localeCompare(a.createdAtIso),
  );
  return includeDemo ? [...realItems, ...getDemoSubmissions()] : realItems;
}

export function exportSubmissionsToCSV(submissions: SurveySubmission[]): void {
  const headers = [
    'รหัสอ้างอิง',
    'PairKey',
    'แหล่งข้อมูล',
    'รอบการประเมิน',
    'วันที่ส่ง',
    'ระดับชั้น',
    'ห้อง',
    'เลขที่',
    'เพศ',
    'GPAX',
    'GPAสังคม',
    'อาชีพครอบครัว',
    'ผู้ตัดสินใจหลัก',
    'สัดส่วนคะแนน_3.3',
    'ระดับความยาก_4.1',
    'ลำดับรายวิชา_4.2',
    'ค่าใช้จ่าย_5.2',
    'การตัดสินใจ_5.3',
    'เหตุผล_5.3',
    'วิชาเพิ่มเติม_2.2',
    ...ALL_ELECTIVE_COURSES.flatMap((c) => [`${c.code}_${c.name}`, `${c.code}_Top5`]),
    ...NEEDS_ITEMS.flatMap((n) => [`${n.code}_D`, `${n.code}_I`]),
  ];

  const escapeCsv = (val: unknown) => {
    const str = String(val ?? '').replace(/\r?\n/g, ' ');
    return `"${str.replace(/"/g, '""')}"`;
  };

  const rows = submissions.map((s) => [
    s.referenceCode,
    s.pairKey,
    s.source === 'demo' ? 'ข้อมูลจำลอง' : s.source === 'firestore' ? 'คลาวด์' : 'เครื่องนี้',
    s.round === 'pre' ? 'ก่อนรับข้อมูลแนะแนว' : 'หลังรับข้อมูลแนะแนว',
    s.submittedDate,
    s.gradeLevel,
    s.classroom,
    s.studentNumber,
    s.part1.gender,
    s.part1.gpax,
    s.part1.socialGpa,
    s.part1.familyOccupation,
    s.part1.decisionMaker,
    s.part3Extras.scoreRatio33,
    s.part4Readiness.difficultyLevel,
    s.part4Readiness.curriculumSequence,
    s.part5Interest.feeReadiness,
    s.part5Interest.postGuidanceDecision,
    s.part5Interest.decisionReason,
    s.part2ExtraCourses,
    ...ALL_ELECTIVE_COURSES.flatMap((c) => {
      const r = s.part2Courses[c.id];
      if (!r) return ['', ''];
      return [r.unknown ? 'ยังไม่รู้จัก' : r.score ?? '', r.top5 ? '1' : '0'];
    }),
    ...NEEDS_ITEMS.flatMap((n) => {
      const r = s.part3Needs[n.id];
      return [r?.d ?? '', r?.i ?? ''];
    }),
  ]);

  const csvContent =
    '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `SSP_Needs_Assessment_PDF_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
