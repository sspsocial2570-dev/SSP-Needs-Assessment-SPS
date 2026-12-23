import {
  ALL_ELECTIVE_COURSES,
  NEEDS_ITEMS,
  NEEDS_SUB_TABS,
  isLowerSecondary,
  isUpperSecondary,
} from '../data/surveySchema';
import type { NeedsSubTabId, SurveyDraft } from '../types/survey';

export interface MissingFieldItem {
  step: number;
  subTabId?: NeedsSubTabId;
  code: string;
  label: string;
}

export interface StepValidationSummary {
  step: number;
  label: string;
  total: number;
  completed: number;
  missingCount: number;
  isComplete: boolean;
  missingItems: MissingFieldItem[];
}

export interface SurveyValidationResult {
  isComplete: boolean;
  totalRequired: number;
  totalCompleted: number;
  totalMissing: number;
  steps: Record<number, StepValidationSummary>;
  allMissing: MissingFieldItem[];
  part2MissingCourseIds: Set<string>;
  part2Top5Needed: number;
  part2Top5Current: number;
  part3MissingByTab: Record<NeedsSubTabId, string[]>;
}

/**
 * Validates every required question in the official PDF questionnaire
 * while allowing students to move freely back and forth between steps.
 * Supplementary open-ended "เพิ่มเติม" textareas (2.2, open31–open35) remain optional.
 */
export function validateSurveyDraft(draft: SurveyDraft): SurveyValidationResult {
  const step0Missing: MissingFieldItem[] = [];
  if (!draft.consented) {
    step0Missing.push({
      step: 0,
      code: 'PDPA',
      label: 'ยืนยันการยินยอมตอบแบบประเมิน',
    });
  }

  // ---- Step 1: Part 1 ----
  const p1 = draft.part1;
  const p1Checks: { ok: boolean; code: string; label: string }[] = [
    { ok: Boolean(p1.gradeLevel), code: '1.1.1', label: 'ระดับชั้นของนักเรียน' },
    { ok: p1.classroom.trim().length > 0, code: '1.1.1', label: 'ห้องเรียน' },
    { ok: p1.studentNumber.trim().length > 0, code: '1.1.1', label: 'เลขที่' },
    { ok: Boolean(p1.gender), code: '1.1.2', label: 'เพศ' },
    { ok: Boolean(p1.gpax), code: '1.1.3', label: 'เกรดเฉลี่ยสะสมรวม (GPAX)' },
    { ok: Boolean(p1.socialGpa), code: '1.1.4', label: 'เกรดเฉลี่ยกลุ่มสาระสังคมศึกษาฯ' },
    { ok: Boolean(p1.familyOccupation), code: '1.2.1', label: 'อาชีพหลักของครอบครัว' },
    { ok: Boolean(p1.decisionMaker), code: '1.2.2', label: 'ผู้มีส่วนตัดสินใจเลือกแผนการเรียน' },
    { ok: p1.favoriteSubjects.length > 0, code: '1.3.1', label: 'กลุ่มสาระการเรียนรู้ที่ชอบ' },
    { ok: p1.favoriteStrands.length > 0, code: '1.3.2', label: 'สาระสังคมศึกษาที่ชอบมากที่สุด' },
    { ok: p1.favoriteStrandReasons.length > 0, code: '1.3.2', label: 'สาเหตุที่ชอบสาระสังคมศึกษา' },
    { ok: p1.dislikedStrands.length > 0, code: '1.3.3', label: 'สาระสังคมศึกษาที่ไม่ชอบมากที่สุด' },
    { ok: p1.dislikedStrandReasons.length > 0, code: '1.3.3', label: 'สาเหตุที่ไม่ชอบสาระสังคมศึกษา' },
    { ok: p1.learningProblems.length > 0, code: '1.3.4', label: 'สภาพปัญหาการเรียนการสอนสังคมศึกษา' },
  ];

  if (p1.gradeLevel && isLowerSecondary(p1.gradeLevel)) {
    p1Checks.push({ ok: Boolean(p1.m3GoalAfterGrad), code: '1.4.1', label: 'เป้าหมายหลังจบ ม.3' });
  }
  if (p1.gradeLevel && isUpperSecondary(p1.gradeLevel)) {
    p1Checks.push({ ok: Boolean(p1.m6GoalAfterGrad), code: '1.4.2', label: 'เป้าหมายหลังจบ ม.6' });
  }

  p1Checks.push(
    { ok: p1.careerGroups.length > 0, code: '1.4.3', label: 'กลุ่มอาชีพสายสังคมศาสตร์ที่สนใจ' },
    { ok: p1.futureCareers.length > 0, code: '1.4.4', label: 'เป้าหมายอาชีพทางสังคมศาสตร์ในอนาคต' },
    { ok: p1.targetFaculty.length > 0, code: '1.4.5', label: 'คณะ/สาขาวิชาที่สนใจศึกษาต่อ' },
    { ok: p1.admissionChannel.length > 0, code: '1.4.6', label: 'แนวทางวางแผนสอบเข้ามหาวิทยาลัย' },
    { ok: p1.selectionFactors.length > 0, code: '1.4.7', label: 'ปัจจัยที่มีอิทธิพลต่อการเลือกแผนการเรียน' },
    { ok: p1.programConcerns.length > 0, code: '1.4.8', label: 'ข้อกังวลและอุปสรรคต่อแผนสังคมศาสตร์' },
  );

  if (p1.gradeLevel && isLowerSecondary(p1.gradeLevel)) {
    p1Checks.push(
      { ok: Boolean(p1.m3TrackInterest), code: '1.4.9', label: 'ระดับความสนใจเลือกแผน SSP เมื่อขึ้น ม.4' },
      { ok: p1.m3TrackInterestReason.trim().length > 0, code: '1.4.9', label: 'เหตุผลสำคัญที่สุด (ข้อ 1.4.9)' },
      { ok: p1.m3SelectionReasons.length > 0, code: '1.4.10', label: 'เหตุผลที่จะเลือกแผนสังคมศาสตร์' },
    );
  }
  if (p1.gradeLevel && isUpperSecondary(p1.gradeLevel)) {
    p1Checks.push(
      { ok: Boolean(p1.m6CurrentTrack), code: '1.4.11', label: 'ประสบการณ์ในแผนการเรียนปัจจุบัน' },
      { ok: Boolean(p1.m6WouldChooseSSP), code: '1.4.12', label: 'หากมีแผน SSP ตอนจบ ม.3 จะเลือกหรือไม่' },
    );
  }

  const step1Missing: MissingFieldItem[] = p1Checks
    .filter((c) => !c.ok)
    .map((c) => ({ step: 1, code: c.code, label: c.label }));
  const step1Completed = p1Checks.length - step1Missing.length;

  // ---- Step 2: Part 2 (31 courses + Top 5 selection) ----
  const part2MissingCourseIds = new Set<string>();
  const step2Missing: MissingFieldItem[] = [];
  let knownCourseCount = 0;
  let top5Count = 0;

  for (const course of ALL_ELECTIVE_COURSES) {
    const r = draft.part2Courses[course.id];
    const answered = Boolean(r && (r.unknown || r.score !== null));
    if (!answered) {
      part2MissingCourseIds.add(course.id);
      step2Missing.push({
        step: 2,
        code: course.code,
        label: `รายวิชา ${course.code} ${course.name}`,
      });
    } else if (!r?.unknown) {
      knownCourseCount++;
    }
    if (r?.top5 && !r.unknown) {
      top5Count++;
    }
  }

  // Require 5 favorite courses (or all known courses if fewer than 5 are marked as known)
  const requiredTop5 = Math.min(5, knownCourseCount);
  const top5Ok = part2MissingCourseIds.size === 0 ? top5Count >= requiredTop5 : top5Count >= 5;
  if (!top5Ok) {
    step2Missing.push({
      step: 2,
      code: 'Top 5',
      label: `เลือกวิชาที่สนใจเรียนมากที่สุด (${top5Count}/${requiredTop5 || 5} วิชา)`,
    });
  }

  const step2Total = ALL_ELECTIVE_COURSES.length + 1;
  const step2Completed =
    ALL_ELECTIVE_COURSES.length - part2MissingCourseIds.size + (top5Ok ? 1 : 0);

  // ---- Step 3: Part 3 (94 D/I items + 3.2 timeSlots + 3.3 scoreRatio) ----
  const part3MissingByTab: Record<NeedsSubTabId, string[]> = {
    '3.1': [],
    '3.2': [],
    '3.3': [],
    '3.4': [],
    '3.5': [],
  };
  const step3Missing: MissingFieldItem[] = [];
  let step3ItemDone = 0;

  for (const item of NEEDS_ITEMS) {
    const r = draft.part3Needs[item.id];
    const ok = Boolean(r && r.d !== null && r.i !== null);
    if (ok) {
      step3ItemDone++;
    } else {
      part3MissingByTab[item.subTabId].push(item.id);
      step3Missing.push({
        step: 3,
        subTabId: item.subTabId,
        code: item.code,
        label: `${item.code} ${item.statement.slice(0, 48)}${item.statement.length > 48 ? '...' : ''}`,
      });
    }
  }

  const timeSlotsOk = draft.part3Extras.timeSlots32.length > 0;
  if (!timeSlotsOk) {
    part3MissingByTab['3.2'].push('timeSlots32');
    step3Missing.push({
      step: 3,
      subTabId: '3.2',
      code: '3.2',
      label: 'ช่วงเวลาที่สะดวกให้จัดกิจกรรมเสริม',
    });
  }

  const scoreRatioOk = Boolean(draft.part3Extras.scoreRatio33);
  if (!scoreRatioOk) {
    part3MissingByTab['3.3'].push('scoreRatio33');
    step3Missing.push({
      step: 3,
      subTabId: '3.3',
      code: '3.3',
      label: 'สัดส่วนคะแนนที่เหมาะสม (ระหว่างเรียน : ปลายภาค)',
    });
  }

  const step3Total = NEEDS_ITEMS.length + 2;
  const step3Completed = step3ItemDone + (timeSlotsOk ? 1 : 0) + (scoreRatioOk ? 1 : 0);

  // ---- Step 4: Part 4 ----
  const p4Checks = [
    { ok: Boolean(draft.part4Readiness.difficultyLevel), code: '4.1', label: 'ระดับความยากของรายวิชาเพิ่มเติม' },
    { ok: Boolean(draft.part4Readiness.curriculumSequence), code: '4.2', label: 'ลำดับการจัดรายวิชาตลอด 3 ปี' },
    { ok: draft.part4Readiness.foundationSubjects.length > 0, code: '4.3', label: 'รายวิชาพื้นฐานที่อยากให้เสริม' },
    { ok: draft.part4Readiness.deviceReadiness.length > 0, code: '4.4', label: 'ความพร้อมด้านอุปกรณ์การเรียน' },
  ];
  const step4Missing: MissingFieldItem[] = p4Checks
    .filter((c) => !c.ok)
    .map((c) => ({ step: 4, code: c.code, label: c.label }));
  const step4Completed = p4Checks.length - step4Missing.length;

  // ---- Step 5: Part 5 ----
  const p5Checks = [
    { ok: draft.part5Interest.desiredHighlights.length > 0, code: '5.1', label: 'จุดเด่นที่อยากให้แผน SSP มีมากที่สุด' },
    { ok: Boolean(draft.part5Interest.feeReadiness), code: '5.2', label: 'ความพร้อมด้านค่าใช้จ่ายเพิ่มเติม' },
    { ok: Boolean(draft.part5Interest.postGuidanceDecision), code: '5.3', label: 'ระดับความสนใจและการตัดสินใจ' },
    { ok: draft.part5Interest.decisionReason.trim().length > 0, code: '5.3', label: 'เหตุผลประกอบการตัดสินใจ (ข้อ 5.3)' },
  ];
  const step5Missing: MissingFieldItem[] = p5Checks
    .filter((c) => !c.ok)
    .map((c) => ({ step: 5, code: c.code, label: c.label }));
  const step5Completed = p5Checks.length - step5Missing.length;

  const steps: Record<number, StepValidationSummary> = {
    0: {
      step: 0,
      label: 'คำชี้แจงและการยินยอม (PDPA)',
      total: 1,
      completed: draft.consented ? 1 : 0,
      missingCount: step0Missing.length,
      isComplete: step0Missing.length === 0,
      missingItems: step0Missing,
    },
    1: {
      step: 1,
      label: 'ตอนที่ 1: ข้อมูลทั่วไปและเป้าหมาย',
      total: p1Checks.length,
      completed: step1Completed,
      missingCount: step1Missing.length,
      isComplete: step1Missing.length === 0,
      missingItems: step1Missing,
    },
    2: {
      step: 2,
      label: 'ตอนที่ 2: รายวิชาเพิ่มเติม (31 วิชา + Top 5)',
      total: step2Total,
      completed: step2Completed,
      missingCount: step2Missing.length,
      isComplete: step2Missing.length === 0,
      missingItems: step2Missing,
    },
    3: {
      step: 3,
      label: 'ตอนที่ 3: ความต้องการจำเป็น D/I (94 ข้อ + ตัวเลือกเสริม)',
      total: step3Total,
      completed: step3Completed,
      missingCount: step3Missing.length,
      isComplete: step3Missing.length === 0,
      missingItems: step3Missing,
    },
    4: {
      step: 4,
      label: 'ตอนที่ 4: ความพร้อมในการเรียน (4.1–4.4)',
      total: p4Checks.length,
      completed: step4Completed,
      missingCount: step4Missing.length,
      isComplete: step4Missing.length === 0,
      missingItems: step4Missing,
    },
    5: {
      step: 5,
      label: 'ตอนที่ 5: ความสนใจต่อแผน SSP (5.1–5.3)',
      total: p5Checks.length,
      completed: step5Completed,
      missingCount: step5Missing.length,
      isComplete: step5Missing.length === 0,
      missingItems: step5Missing,
    },
  };

  const allMissing = [
    ...step0Missing,
    ...step1Missing,
    ...step2Missing,
    ...step3Missing,
    ...step4Missing,
    ...step5Missing,
  ];
  const totalRequired = Object.values(steps).reduce((acc, s) => acc + s.total, 0);
  const totalCompleted = Object.values(steps).reduce((acc, s) => acc + s.completed, 0);

  return {
    isComplete: allMissing.length === 0,
    totalRequired,
    totalCompleted,
    totalMissing: allMissing.length,
    steps,
    allMissing,
    part2MissingCourseIds,
    part2Top5Needed: requiredTop5 || 5,
    part2Top5Current: top5Count,
    part3MissingByTab,
  };
}

export function getFirstIncompleteSubTab(
  missingByTab: Record<NeedsSubTabId, string[]>,
): NeedsSubTabId | null {
  for (const t of NEEDS_SUB_TABS) {
    if (missingByTab[t.id].length > 0) return t.id;
  }
  return null;
}
