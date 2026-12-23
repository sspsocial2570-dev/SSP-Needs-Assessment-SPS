export type SurveyRound = 'pre' | 'post';

export type GradeLevel = 'ม.1' | 'ม.2' | 'ม.3' | 'ม.4' | 'ม.5' | 'ม.6';

export type AppMode = 'survey' | 'dashboard';

export interface SurveyOption {
  id: string;
  label: string;
  exclusive?: boolean;
  hasOtherInput?: boolean;
  description?: string;
}

export interface CareerGroupDef {
  groupTitle: string;
  options: SurveyOption[];
}

export interface SurveyQuestionDef {
  id: string;
  code: string;
  title: string;
  hint?: string;
  type: 'single' | 'multi' | 'text';
  maxSelect?: number;
  options?: SurveyOption[];
  audience?: 'all' | 'lower' | 'upper'; // lower = ม.1-ม.3, upper = ม.4-ม.6
}

export interface ElectiveCourseDef {
  id: string;
  code: string; // e.g. "1.1", "2.11"
  name: string;
  description: string;
  categoryId: string;
}

export interface ElectiveCategoryDef {
  id: string;
  number: string;
  title: string;
  courses: ElectiveCourseDef[];
}

export interface NeedsItemDef {
  id: string;
  code: string;
  statement: string;
  subTabId: NeedsSubTabId;
  groupTitle?: string;
}

export type NeedsSubTabId = '3.1' | '3.2' | '3.3' | '3.4' | '3.5';

export interface NeedsSubTabDef {
  id: NeedsSubTabId;
  shortLabel: string;
  title: string;
  description: string;
}

export interface CourseRating {
  score: number | null; // 1-5
  unknown: boolean; // Exclusive option: ยังไม่รู้จักวิชานี้ (ไม่แน่ใจ)
  top5?: boolean; // สนใจเรียน 5 วิชานี้ (เลือกไม่เกิน 5 วิชา)
}

export interface DIRating {
  d: number | null; // Current state (สภาพปัจจุบัน) 1-5
  i: number | null; // Desired state (ความคาดหวัง) 1-5
}

export interface Part1Data {
  // 1.1
  gradeLevel: GradeLevel | '';
  classroom: string;
  studentNumber: string;
  gender: string;
  gpax: string;
  socialGpa: string;
  // 1.2
  familyOccupation: string;
  familyOccupationOther: string;
  decisionMaker: string;
  // 1.3
  favoriteSubjects: string[]; // 1.3.1
  favoriteStrands: string[]; // 1.3.2
  favoriteStrandReasons: string[];
  favoriteStrandReasonsOther: string;
  dislikedStrands: string[]; // 1.3.3
  dislikedStrandReasons: string[];
  dislikedStrandReasonsOther: string;
  learningProblems: string[]; // 1.3.4
  learningProblemsOther: string;
  // 1.4
  m3GoalAfterGrad: string; // 1.4.1 (ม.1–ม.3)
  m3GoalAfterGradOther: string;
  m6GoalAfterGrad: string; // 1.4.2 (ม.4–ม.6)
  m6GoalAfterGradOther: string;
  careerGroups: string[]; // 1.4.3 (max 3)
  careerGroupsOther: string;
  futureCareers: string[]; // 1.4.4 (max 3)
  futureCareersOther: string;
  targetFaculty: string[]; // 1.4.5 (max 3)
  targetFacultyOther: string;
  admissionChannel: string[]; // 1.4.6 (max 2)
  selectionFactors: string[]; // 1.4.7 (max 3)
  selectionFactorsOther: string;
  programConcerns: string[]; // 1.4.8 (multi)
  programConcernsOther: string;
  m3TrackInterest: string; // 1.4.9 (ม.1–ม.3)
  m3TrackInterestReason: string;
  m3SelectionReasons: string[]; // 1.4.10 (ม.1–ม.3, max 2)
  m6CurrentTrack: string; // 1.4.11 (ม.4–ม.6)
  m6CurrentTrackOther: string;
  m6WouldChooseSSP: string; // 1.4.12 (ม.4–ม.6)
}

export interface Part3Extras {
  open31: string;
  open32: string;
  timeSlots32: string[];
  open33: string;
  scoreRatio33: string;
  open34: string;
  open35: string;
}

export interface Part4ReadinessData {
  difficultyLevel: string; // 4.1 (single)
  difficultyLevelOther: string;
  curriculumSequence: string; // 4.2 (single)
  foundationSubjects: string[]; // 4.3 (multi, exclusive ไม่ต้องการวิชาเสริม)
  deviceReadiness: string[]; // 4.4 (multi)
  deviceReadinessOther: string;
}

export interface Part5InterestData {
  desiredHighlights: string[]; // 5.1 (max 2)
  desiredHighlightsOther: string;
  feeReadiness: string; // 5.2 (single)
  postGuidanceDecision: string; // 5.3 (single)
  decisionReason: string; // ระบุเหตุผล ของ 5.3
}

export interface SurveyDraft {
  consented: boolean;
  submittedDate: string; // YYYY-MM-DD
  round: SurveyRound;
  currentStep: number; // 0 to 6 (7 steps)
  part1: Part1Data;
  part2Courses: Record<string, CourseRating>;
  part2ExtraCourses: string; // 2.2
  part3Needs: Record<string, DIRating>;
  part3Extras: Part3Extras;
  part4Readiness: Part4ReadinessData;
  part5Interest: Part5InterestData;
  updatedAt: string;
}

export interface SurveySubmission {
  id: string;
  referenceCode: string;
  pairKey: string;
  round: SurveyRound;
  submittedDate: string;
  consented: boolean;
  gradeLevel: GradeLevel;
  classroom: string;
  studentNumber: string;
  part1: Part1Data;
  part2Courses: Record<string, CourseRating>;
  part2ExtraCourses: string;
  part3Needs: Record<string, DIRating>;
  part3Extras: Part3Extras;
  part4Readiness: Part4ReadinessData;
  part5Interest: Part5InterestData;
  isDemo: boolean;
  source: 'firestore' | 'local' | 'demo';
  createdAtIso: string;
}

export interface AnalyticsFilterState {
  round: 'all' | SurveyRound;
  gradeGroup: 'all' | 'lower' | 'upper' | GradeLevel;
  gender: 'all' | string;
  gpax: 'all' | string;
  includeDemo: boolean;
}

export interface PNIItemResult {
  id: string;
  code: string;
  statement: string;
  subTabId: NeedsSubTabId;
  groupTitle?: string;
  n: number;
  meanD: number;
  meanI: number;
  gap: number;
  pniModified: number;
  sdD: number;
  sdI: number;
  rank: number;
  isTopPriority: boolean;
}

export interface PrePostPairComparison {
  pairKey: string;
  gradeLevel: GradeLevel;
  classroom: string;
  studentNumber: string;
  pre: SurveySubmission;
  post: SurveySubmission;
  preInterestScore: number;
  postInterestScore: number;
  deltaInterest: number;
  preMeanD: number;
  postMeanD: number;
  preMeanI: number;
  postMeanI: number;
}
