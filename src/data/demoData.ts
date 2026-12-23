import {
  ALL_CAREER_OPTIONS,
  ALL_ELECTIVE_COURSES,
  CURRICULUM_SEQUENCE_OPTIONS,
  DECISION_MAKER_OPTIONS,
  DESIRED_HIGHLIGHTS_OPTIONS,
  DEVICE_READINESS_OPTIONS,
  DIFFICULTY_LEVEL_OPTIONS,
  DISLIKED_STRAND_REASONS_OPTIONS,
  FAMILY_OCCUPATION_OPTIONS,
  FAVORITE_STRAND_REASONS_OPTIONS,
  FAVORITE_SUBJECT_OPTIONS,
  FEE_READINESS_OPTIONS,
  FOUNDATION_SUBJECTS_OPTIONS,
  GENDER_OPTIONS,
  GPA_OPTIONS,
  LEARNING_PROBLEMS_OPTIONS,
  NEEDS_ITEMS,
  PART1_QUESTIONS,
  POST_DECISION_OPTIONS,
  SCORE_RATIO_33_OPTIONS,
  SOCIAL_STRAND_OPTIONS,
  TIME_SLOTS_32_OPTIONS,
  buildPairKey,
  isLowerSecondary,
} from './surveySchema';
import type {
  CourseRating,
  DIRating,
  GradeLevel,
  Part1Data,
  Part3Extras,
  Part4ReadinessData,
  Part5InterestData,
  SurveySubmission,
} from '../types/survey';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted<T>(rng: () => number, items: { value: T; weight: number }[]): T {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let r = rng() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

function pickMulti<T>(rng: () => number, list: T[], min: number, max: number): T[] {
  const count = min + Math.floor(rng() * (max - min + 1));
  const pool = [...list];
  const out: T[] = [];
  while (out.length < count && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

function clampLikert(val: number): number {
  return Math.max(1, Math.min(5, Math.round(val)));
}

const DEMO_REASONS = [
  'สนใจด้านกฎหมายและรัฐศาสตร์ อยากปูพื้นฐานตั้งแต่ ม.ปลาย',
  'ชอบรายวิชาการเงิน การลงทุน และการทำโครงงานจริง',
  'อยากได้ผลงาน Portfolio ที่ตรงกับคณะนิติศาสตร์/รัฐศาสตร์',
  'ยังเปรียบเทียบกับแผนวิทย์-คณิต และศิลป์-ภาษา อยู่',
  'อยากฟังรายละเอียดค่าใช้จ่ายและตารางเรียนจากโรงเรียนเพิ่มเติม',
  'ถนัดด้านภาษาและวิทยาศาสตร์มากกว่าในตอนนี้',
  'ชอบครูสังคมฯ และกิจกรรมศาลจำลองกับทัศนศึกษา',
];

const DEMO_EXTRA_COURSES = [
  'ภาษาอังกฤษเพื่อกฎหมายและข่าวโลก',
  'จิตวิทยาและการพัฒนาตนเอง',
  'กฎหมายไซเบอร์และ AI กับสังคม',
  '',
  '',
  '',
];

let cachedDemoSubmissions: SurveySubmission[] | null = null;

function buildSingleSubmission(
  rng: () => number,
  idx: number,
  grade: GradeLevel,
  classroom: string,
  studentNumber: string,
  round: 'pre' | 'post',
  gender: string,
  gpax: string,
  socialGpa: string,
  occupation: string,
  decisionMaker: string,
  dayOffset: number,
  baseBoost: number,
): SurveySubmission {
  const lower = isLowerSecondary(grade);
  const pairKey = buildPairKey(grade, classroom, studentNumber);
  const dateObj = new Date(2026, 11, Math.max(1, 20 - dayOffset));
  const submittedDate = dateObj.toISOString().slice(0, 10);

  const favSubj = FAVORITE_SUBJECT_OPTIONS.map((o) => o.id);
  const strands = SOCIAL_STRAND_OPTIONS.map((o) => o.id);
  const favReasons = FAVORITE_STRAND_REASONS_OPTIONS.filter((o) => !o.hasOtherInput).map((o) => o.id);
  const disReasons = DISLIKED_STRAND_REASONS_OPTIONS.filter((o) => !o.hasOtherInput).map((o) => o.id);
  const probs = LEARNING_PROBLEMS_OPTIONS.filter((o) => !o.hasOtherInput).map((o) => o.id);
  const cGroups = PART1_QUESTIONS.careerGroups.options!.filter((o) => !o.hasOtherInput && !o.exclusive).map((o) => o.id);
  const careers = ALL_CAREER_OPTIONS.filter((o) => !o.hasOtherInput && !o.exclusive).map((o) => o.id);
  const faculties = PART1_QUESTIONS.targetFaculty.options!.filter((o) => !o.hasOtherInput && !o.exclusive).map((o) => o.id);
  const admissions = PART1_QUESTIONS.admissionChannel.options!.filter((o) => !o.exclusive).map((o) => o.id);
  const factors = PART1_QUESTIONS.selectionFactors.options!.filter((o) => !o.hasOtherInput).map((o) => o.id);
  const concerns = PART1_QUESTIONS.programConcerns.options!.filter((o) => !o.hasOtherInput).map((o) => o.id);
  const m3Reasons = PART1_QUESTIONS.m3SelectionReasons.options!.map((o) => o.id);

  const part1: Part1Data = {
    gradeLevel: grade,
    classroom,
    studentNumber,
    gender,
    gpax,
    socialGpa,
    familyOccupation: occupation,
    familyOccupationOther: '',
    decisionMaker,
    favoriteSubjects: pickMulti(rng, favSubj, 1, 3),
    favoriteStrands: pickMulti(rng, strands, 1, 2),
    favoriteStrandReasons: pickMulti(rng, favReasons, 1, 2),
    favoriteStrandReasonsOther: '',
    dislikedStrands: pickMulti(rng, strands, 1, 1),
    dislikedStrandReasons: pickMulti(rng, disReasons, 1, 2),
    dislikedStrandReasonsOther: '',
    learningProblems: pickMulti(rng, probs, 1, 3),
    learningProblemsOther: '',
    m3GoalAfterGrad: lower
      ? pickWeighted(rng, [
          { value: 'ศึกษาต่อระดับมัธยมศึกษาตอนปลาย', weight: 74 },
          { value: 'ศึกษาต่อสายอาชีพ และอาชีวศึกษา', weight: 14 },
          { value: 'ประกอบอาชีพหรือทำธุรกิจทันที', weight: 2 },
          { value: 'ยังไม่แน่ใจ', weight: 10 },
        ])
      : '',
    m3GoalAfterGradOther: '',
    m6GoalAfterGrad: !lower
      ? pickWeighted(rng, [
          { value: 'ศึกษาต่อระดับอุดมศึกษา', weight: 82 },
          { value: 'ศึกษาต่อสายอาชีพ และอาชีวศึกษา', weight: 8 },
          { value: 'ประกอบอาชีพหรือทำธุรกิจทันที', weight: 3 },
          { value: 'ยังไม่แน่ใจ', weight: 7 },
        ])
      : '',
    m6GoalAfterGradOther: '',
    careerGroups: rng() < 0.08 ? ['ยังไม่แน่ใจ'] : pickMulti(rng, cGroups, 1, 3),
    careerGroupsOther: '',
    futureCareers: rng() < 0.08 ? ['ยังไม่แน่ใจ'] : pickMulti(rng, careers, 1, 3),
    futureCareersOther: '',
    targetFaculty: rng() < 0.08 ? ['ยังไม่แน่ใจ'] : pickMulti(rng, faculties, 1, 3),
    targetFacultyOther: '',
    admissionChannel: rng() < 0.1 ? ['ยังไม่ทราบช่องทาง'] : pickMulti(rng, admissions, 1, 2),
    selectionFactors: pickMulti(rng, factors, 2, 3),
    selectionFactorsOther: '',
    programConcerns: pickMulti(rng, concerns, 1, 3),
    programConcernsOther: '',
    m3TrackInterest: lower
      ? pickWeighted(rng, [
          { value: 'สนใจมาก (ตั้งใจเลือกเป็นอันดับ 1)', weight: round === 'post' ? 38 : 22 },
          { value: 'ค่อนข้างสนใจ', weight: 36 },
          { value: 'ยังไม่แน่ใจ', weight: round === 'post' ? 16 : 28 },
          { value: 'ไม่สนใจ', weight: round === 'post' ? 10 : 14 },
        ])
      : '',
    m3TrackInterestReason: lower ? DEMO_REASONS[idx % DEMO_REASONS.length] : '',
    m3SelectionReasons: lower ? pickMulti(rng, m3Reasons, 1, 2) : [],
    m6CurrentTrack: !lower
      ? pickWeighted(rng, [
          { value: 'วิทย์–คณิต', weight: 35 },
          { value: 'ศิลป์–ภาษา', weight: 35 },
          { value: 'ศิลป์–คำนวณ', weight: 22 },
          { value: 'แผนอื่น', weight: 8 },
        ])
      : '',
    m6CurrentTrackOther: '',
    m6WouldChooseSSP: !lower
      ? pickWeighted(rng, [
          { value: 'เลือกแน่นอน', weight: 34 },
          { value: 'อาจเลือก', weight: 42 },
          { value: 'ไม่เลือก', weight: 12 },
          { value: 'ไม่แน่ใจ', weight: 12 },
        ])
      : '',
  };

  // Part 2: 31 elective courses + pick 5 Top-5 favorites
  const part2Courses: Record<string, CourseRating> = {};
  const scoredIds: { id: string; score: number }[] = [];
  for (const course of ALL_ELECTIVE_COURSES) {
    const isLawOrFinance =
      ['c2_1', 'c2_2', 'c2_3', 'c2_6', 'c2_7', 'c3_1', 'c3_2', 'c5_3', 'c6_2'].includes(course.id);
    const mean = isLawOrFinance ? 4.25 : 3.55;
    const unkProb = ['c2_9', 'c2_11', 'c4_2', 'c5_1'].includes(course.id)
      ? round === 'post' ? 0.14 : 0.28
      : round === 'post' ? 0.05 : 0.12;

    if (rng() < unkProb) {
      part2Courses[course.id] = { score: null, unknown: true, top5: false };
    } else {
      const score = clampLikert(mean + (rng() - 0.5) * 2.0);
      part2Courses[course.id] = { score, unknown: false, top5: false };
      scoredIds.push({ id: course.id, score: score + rng() * 0.6 });
    }
  }
  scoredIds.sort((a, b) => b.score - a.score);
  for (const pick of scoredIds.slice(0, 5)) {
    part2Courses[pick.id].top5 = true;
  }

  // Part 3: 94 D/I items with realistic priority gaps (e.g. Mock Court, Field trip, Internships, GIS, Portfolio, Financial Literacy)
  const part3Needs: Record<string, DIRating> = {};
  const highPriorityCodes = new Set([
    'n31_1', 'n31_5', 'n31_13', 'n32_4', 'n32_6', 'n32_7', 'n33_2', 'n33_6',
    'n34_5', 'n34_11', 'n34_17', 'n34_21', 'n34_28', 'n34_39', 'n34_41',
  ]);
  for (const item of NEEDS_ITEMS) {
    const isHigh = highPriorityCodes.has(item.id);
    const dBase = isHigh ? 2.35 : 3.15;
    const iBase = isHigh ? 4.65 : 4.25;
    const dShift = round === 'post' ? 0.15 : 0;
    const dVal = clampLikert(dBase + dShift + (rng() - 0.5) * 1.6);
    const iVal = clampLikert(Math.max(dVal, iBase + (rng() - 0.5) * 1.2));
    part3Needs[item.id] = { d: dVal, i: iVal };
  }

  const part3Extras: Part3Extras = {
    open31: '',
    open32: '',
    timeSlots32: pickMulti(rng, TIME_SLOTS_32_OPTIONS.map((o) => o.id), 1, 2),
    open33: '',
    scoreRatio33: pickWeighted(rng, [
      { value: SCORE_RATIO_33_OPTIONS[0].id, weight: 10 },
      { value: SCORE_RATIO_33_OPTIONS[1].id, weight: 22 },
      { value: SCORE_RATIO_33_OPTIONS[2].id, weight: 34 },
      { value: SCORE_RATIO_33_OPTIONS[3].id, weight: 22 },
      { value: SCORE_RATIO_33_OPTIONS[4].id, weight: 8 },
      { value: SCORE_RATIO_33_OPTIONS[5].id, weight: 4 },
    ]),
    open34: '',
    open35: '',
  };

  // Part 4 (PDF Page 19)
  const part4Readiness: Part4ReadinessData = {
    difficultyLevel: pickWeighted(rng, [
      { value: DIFFICULTY_LEVEL_OPTIONS[0].id, weight: 12 },
      { value: DIFFICULTY_LEVEL_OPTIONS[1].id, weight: 24 },
      { value: DIFFICULTY_LEVEL_OPTIONS[2].id, weight: 26 },
      { value: DIFFICULTY_LEVEL_OPTIONS[3].id, weight: 22 },
      { value: DIFFICULTY_LEVEL_OPTIONS[4].id, weight: 16 },
    ]),
    difficultyLevelOther: '',
    curriculumSequence: pickWeighted(rng, [
      { value: CURRICULUM_SEQUENCE_OPTIONS[0].id, weight: 46 },
      { value: CURRICULUM_SEQUENCE_OPTIONS[1].id, weight: 20 },
      { value: CURRICULUM_SEQUENCE_OPTIONS[2].id, weight: 26 },
      { value: CURRICULUM_SEQUENCE_OPTIONS[3].id, weight: 8 },
    ]),
    foundationSubjects:
      rng() < 0.08
        ? ['ไม่ต้องการวิชาเสริม']
        : pickMulti(
            rng,
            FOUNDATION_SUBJECTS_OPTIONS.filter((o) => !o.exclusive).map((o) => o.id),
            1,
            3,
          ),
    deviceReadiness: pickMulti(
      rng,
      DEVICE_READINESS_OPTIONS.filter((o) => !o.hasOtherInput).map((o) => o.id),
      1,
      3,
    ),
    deviceReadinessOther: '',
  };

  // Part 5 (PDF Page 20)
  const score3 = clampLikert((round === 'post' ? 2.45 : 1.95) + baseBoost + (rng() - 0.5) * 1.1);
  const clampedScore = Math.max(1, Math.min(3, score3));
  const decisionObj = POST_DECISION_OPTIONS.find((o) => o.score === clampedScore) || POST_DECISION_OPTIONS[1];

  const part5Interest: Part5InterestData = {
    desiredHighlights: pickMulti(
      rng,
      DESIRED_HIGHLIGHTS_OPTIONS.filter((o) => !o.hasOtherInput).map((o) => o.id),
      1,
      2,
    ),
    desiredHighlightsOther: '',
    feeReadiness: pickWeighted(rng, [
      { value: FEE_READINESS_OPTIONS[0].id, weight: 38 },
      { value: FEE_READINESS_OPTIONS[1].id, weight: 28 },
      { value: FEE_READINESS_OPTIONS[2].id, weight: 10 },
      { value: FEE_READINESS_OPTIONS[3].id, weight: 4 },
      { value: FEE_READINESS_OPTIONS[4].id, weight: 20 },
    ]),
    postGuidanceDecision: decisionObj.id,
    decisionReason: DEMO_REASONS[idx % DEMO_REASONS.length],
  };

  const refNum = String(1000 + idx).slice(-4);
  return {
    id: `demo_${idx}_${round}`,
    referenceCode: `SSP-DEMO-${round.toUpperCase()}-${refNum}`,
    pairKey,
    round,
    submittedDate,
    consented: true,
    gradeLevel: grade,
    classroom,
    studentNumber,
    part1,
    part2Courses,
    part2ExtraCourses: DEMO_EXTRA_COURSES[idx % DEMO_EXTRA_COURSES.length],
    part3Needs,
    part3Extras,
    part4Readiness,
    part5Interest,
    isDemo: true,
    source: 'demo',
    createdAtIso: dateObj.toISOString(),
  };
}

export function getDemoSubmissions(): SurveySubmission[] {
  if (cachedDemoSubmissions) return cachedDemoSubmissions;
  const rng = mulberry32(25700202);
  const results: SurveySubmission[] = [];

  const gradeDistribution: { grade: GradeLevel; count: number; rooms: string[] }[] = [
    { grade: 'ม.1', count: 14, rooms: ['1/1', '1/2', '1/3'] },
    { grade: 'ม.2', count: 16, rooms: ['2/1', '2/2', '2/4'] },
    { grade: 'ม.3', count: 30, rooms: ['3/1', '3/2', '3/3', '3/5'] },
    { grade: 'ม.4', count: 14, rooms: ['4/2', '4/4', '4/6'] },
    { grade: 'ม.5', count: 8, rooms: ['5/3', '5/5'] },
    { grade: 'ม.6', count: 8, rooms: ['6/1', '6/4'] },
  ];

  let idx = 1;
  for (const cfg of gradeDistribution) {
    for (let i = 0; i < cfg.count; i++) {
      const classroom = cfg.rooms[i % cfg.rooms.length];
      const studentNumber = String(((idx * 3) % 38) + 1);
      const gender = pickWeighted(rng, [
        { value: GENDER_OPTIONS[0].id, weight: 38 },
        { value: GENDER_OPTIONS[1].id, weight: 54 },
        { value: GENDER_OPTIONS[2].id, weight: 8 },
      ]);
      const gpax = pickWeighted(rng, [
        { value: GPA_OPTIONS[0].id, weight: 28 },
        { value: GPA_OPTIONS[1].id, weight: 38 },
        { value: GPA_OPTIONS[2].id, weight: 24 },
        { value: GPA_OPTIONS[3].id, weight: 10 },
      ]);
      const socialGpa = pickWeighted(rng, [
        { value: GPA_OPTIONS[0].id, weight: 40 },
        { value: GPA_OPTIONS[1].id, weight: 35 },
        { value: GPA_OPTIONS[2].id, weight: 18 },
        { value: GPA_OPTIONS[3].id, weight: 7 },
      ]);
      const occupation = pickWeighted(rng, [
        { value: FAMILY_OCCUPATION_OPTIONS[0].id, weight: 22 },
        { value: FAMILY_OCCUPATION_OPTIONS[1].id, weight: 14 },
        { value: FAMILY_OCCUPATION_OPTIONS[2].id, weight: 24 },
        { value: FAMILY_OCCUPATION_OPTIONS[3].id, weight: 28 },
        { value: FAMILY_OCCUPATION_OPTIONS[4].id, weight: 12 },
      ]);
      const decisionMaker = pickWeighted(rng, [
        { value: DECISION_MAKER_OPTIONS[0].id, weight: 34 },
        { value: DECISION_MAKER_OPTIONS[1].id, weight: 16 },
        { value: DECISION_MAKER_OPTIONS[2].id, weight: 38 },
        { value: DECISION_MAKER_OPTIONS[3].id, weight: 7 },
        { value: DECISION_MAKER_OPTIONS[4].id, weight: 5 },
      ]);

      const shouldPair = idx <= 42;
      const baseBoost = (rng() - 0.5) * 0.4;
      const dayOffset = Math.floor(rng() * 14) + 3;

      if (shouldPair) {
        results.push(
          buildSingleSubmission(rng, idx, cfg.grade, classroom, studentNumber, 'pre', gender, gpax, socialGpa, occupation, decisionMaker, dayOffset, baseBoost - 0.25),
        );
        results.push(
          buildSingleSubmission(rng, idx + 500, cfg.grade, classroom, studentNumber, 'post', gender, gpax, socialGpa, occupation, decisionMaker, Math.max(1, dayOffset - 2), baseBoost + 0.35),
        );
      } else {
        const round: 'pre' | 'post' = rng() < 0.55 ? 'pre' : 'post';
        results.push(
          buildSingleSubmission(rng, idx, cfg.grade, classroom, studentNumber, round, gender, gpax, socialGpa, occupation, decisionMaker, dayOffset, baseBoost),
        );
      }
      idx++;
    }
  }

  cachedDemoSubmissions = results;
  return results;
}
