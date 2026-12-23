import { ALL_ELECTIVE_COURSES, ELECTIVE_CATEGORIES, NEEDS_ITEMS } from '../data/surveySchema';
import type { SurveySubmission } from '../types/survey';

export interface AptitudeDimensionScore {
  id: string;
  label: string;
  shortLabel: string;
  score: number; // 0..100
  weight: number; // percentage weight
  note: string;
}

export interface TrackAffinityScore {
  categoryId: string;
  trackLabel: string;
  shortLabel: string;
  score: number; // 0..100
  meanCourseScore: number; // 0..5
  top5PickedCount: number;
  recommendedCareers: string[];
}

export interface StudentAptitudeResult {
  overallPct: number; // 0..100
  tierLabel: string;
  tierTone: 'high' | 'good' | 'moderate' | 'explore';
  tierSummary: string;
  dimensions: AptitudeDimensionScore[];
  trackScores: TrackAffinityScore[];
  topTracks: TrackAffinityScore[];
  favoriteElectives: { code: string; name: string; score: number | null; top5: boolean }[];
}

function gpaToPct(gpa: string): number {
  if (gpa === '3.50–4.00') return 100;
  if (gpa === '3.00–3.49') return 82;
  if (gpa === '2.50–2.99') return 64;
  if (gpa === 'ต่ำกว่า 2.50') return 42;
  return 55;
}

function clampPct(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

const TRACK_META: Record<string, { short: string; label: string; keywords: string[]; careers: string[] }> = {
  cat1: {
    short: 'ปรัชญา/ศาสนา',
    label: 'ปรัชญา ศาสนา และพหุวัฒนธรรม',
    keywords: ['ศาสนา', 'ปรัชญา', 'พหุวัฒนธรรม', 'มนุษยศาสตร์', 'จริยธรรม'],
    careers: ['นักวิชาการวัฒนธรรม', 'นักพัฒนาสังคม', 'นักปรัชญา/ครูสังคม'],
  },
  cat2: {
    short: 'นิติ/รัฐศาสตร์',
    label: 'นิติศาสตร์ รัฐศาสตร์ และพลเมือง',
    keywords: ['นิติ', 'กฎหมาย', 'รัฐ', 'การเมือง', 'ปกครอง', 'การทูต', 'ตำรวจ', 'ยุติธรรม'],
    careers: ['ทนายความ/ผู้พิพากษา', 'นักการทูต', 'ปลัดอำเภอ/นักนโยบาย'],
  },
  cat3: {
    short: 'เศรษฐศาสตร์',
    label: 'เศรษฐศาสตร์ การเงิน และผู้ประกอบการ',
    keywords: ['เศรษฐ', 'การเงิน', 'ลงทุน', 'ผู้ประกอบการ', 'ธุรกิจ', 'พาณิชย'],
    careers: ['นักเศรษฐศาสตร์', 'นักวิเคราะห์การลงทุน', 'ผู้ประกอบการดิจิทัล'],
  },
  cat4: {
    short: 'ประวัติศาสตร์',
    label: 'ประวัติศาสตร์ และโบราณคดีท้องถิ่น',
    keywords: ['ประวัติ', 'โบราณ', 'พิพิธ', 'มรดก', 'อักษร', 'จดหมายเหตุ'],
    careers: ['ภัณฑารักษ์', 'นักวิจัยประวัติศาสตร์', 'ครีเอเตอร์สายสังคม'],
  },
  cat5: {
    short: 'ภูมิศาสตร์/GIS',
    label: 'ภูมิศาสตร์ และภูมิสารสนเทศ',
    keywords: ['ภูมิ', 'gis', 'แผนที่', 'ผังเมือง', 'สิ่งแวดล้อม', 'ท่องเที่ย', 'มัคคุเทศก์', 'สถาปัตย'],
    careers: ['นักภูมิสารสนเทศ (GIS)', 'นักผังเมือง', 'มัคคุเทศก์เชิงวัฒนธรรม'],
  },
  cat6: {
    short: 'บูรณาการ/วิจัย',
    label: 'สหวิชาบูรณาการ และวิจัยสังคม',
    keywords: ['วิจัย', 'สื่อ', 'นิเทศ', 'ครู', 'ครุศาสตร์', 'ศึกษา', 'วิศวกรสังคม', 'จิตวิทยา', 'สังคมสงเคราะห์'],
    careers: ['นักวิจัยสังคม/วิศวกรสังคม', 'สื่อสารมวลชนดิจิทัล', 'ครูสังคมศึกษา'],
  },
};

/**
 * Computes a transparent Social Science aptitude & affinity profile (%)
 * directly from a student's completed assessment submission.
 */
export function computeStudentAptitude(submission: SurveySubmission): StudentAptitudeResult {
  const { part1, part2Courses, part3Needs, part5Interest } = submission;

  // 1. Academic readiness (15%) — socialGpa weighted 70%, overall GPAX 30%
  const socialPct = gpaToPct(part1.socialGpa);
  const gpaxPct = gpaToPct(part1.gpax);
  const academicScore = clampPct(socialPct * 0.7 + gpaxPct * 0.3);

  // 2. Attitude toward Social Studies (20%)
  const likesSocialSubject = part1.favoriteSubjects.includes('สังคมศึกษา ศาสนา และวัฒนธรรม');
  const favCount = part1.favoriteStrands.length;
  const disCount = part1.dislikedStrands.length;
  const strandRatio = favCount + disCount > 0 ? favCount / (favCount + disCount) : 0.5;
  const likesReasonBonus = Math.min(18, part1.favoriteStrandReasons.length * 6);
  const attitudeScore = clampPct(
    (likesSocialSubject ? 48 : 22) + strandRatio * 34 + likesReasonBonus,
  );

  // 3. Career & Faculty Alignment (25%)
  const hasNoCareerInterest =
    part1.careerGroups.includes('ไม่มีความสนใจในกลุ่มอาชีพเกี่ยวกับสายสังคมศาสตร์') ||
    part1.futureCareers.includes('ไม่มีความสนใจในอาชีพเกี่ยวกับสายสังคมศาสตร์');
  const careerUnsure =
    part1.careerGroups.includes('ยังไม่แน่ใจ') && part1.futureCareers.includes('ยังไม่แน่ใจ');
  const validCareerGroups = part1.careerGroups.filter(
    (g) => g !== 'ไม่มีความสนใจในกลุ่มอาชีพเกี่ยวกับสายสังคมศาสตร์' && g !== 'ยังไม่แน่ใจ',
  ).length;
  const validCareers = part1.futureCareers.filter(
    (c) => c !== 'ไม่มีความสนใจในอาชีพเกี่ยวกับสายสังคมศาสตร์' && c !== 'ยังไม่แน่ใจ',
  ).length;
  const validFaculties = part1.targetFaculty.filter(
    (f) => f !== 'ไม่มีความสนใจในคณะเกี่ยวกับสายสังคมศาสตร์' && f !== 'ยังไม่แน่ใจ',
  ).length;

  let careerScore = 0;
  if (hasNoCareerInterest && validCareers === 0 && validFaculties === 0) {
    careerScore = 18;
  } else if (careerUnsure && validFaculties === 0) {
    careerScore = 48;
  } else {
    careerScore =
      Math.min(35, (validCareerGroups / 3) * 35) +
      Math.min(35, (validCareers / 3) * 35) +
      Math.min(30, (validFaculties / 3) * 30);
  }
  careerScore = clampPct(careerScore);

  // 4. Elective Course Interest (20%)
  const ratedCourseScores: number[] = [];
  let top5Picked = 0;
  for (const c of ALL_ELECTIVE_COURSES) {
    const r = part2Courses[c.id];
    if (!r) continue;
    if (r.top5) top5Picked++;
    if (!r.unknown && typeof r.score === 'number') {
      ratedCourseScores.push(r.score);
    }
  }
  const meanCourse =
    ratedCourseScores.length > 0
      ? ratedCourseScores.reduce((a, b) => a + b, 0) / ratedCourseScores.length
      : 0;
  const courseScore = clampPct(((meanCourse / 5) * 82) + Math.min(18, (top5Picked / 5) * 18));

  // 5. Learning Expectation & SSP Commitment (20%)
  const iScores: number[] = [];
  for (const item of NEEDS_ITEMS) {
    const r = part3Needs[item.id];
    if (r && typeof r.i === 'number') iScores.push(r.i);
  }
  const meanI = iScores.length > 0 ? iScores.reduce((a, b) => a + b, 0) / iScores.length : 0;

  let trackInterestPct = 55;
  if (part1.m3TrackInterest) {
    if (part1.m3TrackInterest.includes('สนใจมาก')) trackInterestPct = 100;
    else if (part1.m3TrackInterest.includes('ค่อนข้างสนใจ')) trackInterestPct = 78;
    else if (part1.m3TrackInterest.includes('ยังไม่แน่ใจ')) trackInterestPct = 50;
    else trackInterestPct = 25;
  } else if (part1.m6WouldChooseSSP) {
    if (part1.m6WouldChooseSSP === 'เลือกแน่นอน') trackInterestPct = 100;
    else if (part1.m6WouldChooseSSP === 'อาจเลือก') trackInterestPct = 76;
    else if (part1.m6WouldChooseSSP === 'ไม่แน่ใจ') trackInterestPct = 50;
    else trackInterestPct = 25;
  }

  let decisionPct = 50;
  if (part5Interest.postGuidanceDecision.includes('สนใจอย่างยิ่ง')) decisionPct = 100;
  else if (part5Interest.postGuidanceDecision.includes('อยู่ระหว่างตัดสินใจ')) decisionPct = 65;
  else if (part5Interest.postGuidanceDecision.includes('ยังไม่สนใจ')) decisionPct = 22;

  const commitmentScore = clampPct((meanI / 5) * 40 + trackInterestPct * 0.3 + decisionPct * 0.3);

  const dimensions: AptitudeDimensionScore[] = [
    {
      id: 'academic',
      label: 'พื้นฐานผลการเรียนสังคมศึกษาฯ',
      shortLabel: 'ผลการเรียน',
      score: academicScore,
      weight: 15,
      note: `เกรดสังคมฯ ${part1.socialGpa || '-'} · GPAX ${part1.gpax || '-'}`,
    },
    {
      id: 'attitude',
      label: 'ทัศนคติและความชอบสาระสังคมฯ',
      shortLabel: 'ทัศนคติ',
      score: attitudeScore,
      weight: 20,
      note: `สาระที่ชอบ ${favCount} / ไม่ชอบ ${disCount}`,
    },
    {
      id: 'career',
      label: 'ความสอดคล้องอาชีพและคณะสายสังคมฯ',
      shortLabel: 'อาชีพ/คณะ',
      score: careerScore,
      weight: 25,
      note: `เลือกคณะสายสังคมฯ ${validFaculties} คณะ`,
    },
    {
      id: 'courses',
      label: 'ความสนใจในรายวิชาเพิ่มเติม (31 วิชา)',
      shortLabel: 'รายวิชา SSP',
      score: courseScore,
      weight: 20,
      note: `ค่าเฉลี่ย ${meanCourse.toFixed(2)}/5 · Top 5: ${top5Picked} วิชา`,
    },
    {
      id: 'commitment',
      label: 'ความมุ่งมั่นและเป้าหมายต่อแผน SSP',
      shortLabel: 'ความมุ่งมั่น',
      score: commitmentScore,
      weight: 20,
      note: `ความคาดหวัง (I) เฉลี่ย ${meanI.toFixed(2)}/5`,
    },
  ];

  const overallPct = clampPct(
    dimensions.reduce((sum, d) => sum + (d.score * d.weight) / 100, 0),
  );

  // Per-track affinity (6 elective categories)
  const careerBag = [
    ...part1.careerGroups,
    ...part1.futureCareers,
    ...part1.targetFaculty,
    ...part1.favoriteStrands,
  ]
    .join(' ')
    .toLowerCase();

  const trackScores: TrackAffinityScore[] = ELECTIVE_CATEGORIES.map((cat) => {
    const meta = TRACK_META[cat.id];
    const scores: number[] = [];
    let picked = 0;
    for (const c of cat.courses) {
      const r = part2Courses[c.id];
      if (!r) continue;
      if (r.top5) picked++;
      if (!r.unknown && typeof r.score === 'number') scores.push(r.score);
    }
    const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    const keywordMatches = meta.keywords.filter((kw) => careerBag.includes(kw.toLowerCase())).length;
    const alignmentBonus = Math.min(20, keywordMatches * 7);
    const top5Bonus = Math.min(18, picked * 9);
    const trackPct = clampPct((avg / 5) * 65 + alignmentBonus + top5Bonus);

    return {
      categoryId: cat.id,
      trackLabel: meta.label,
      shortLabel: meta.short,
      score: trackPct,
      meanCourseScore: avg,
      top5PickedCount: picked,
      recommendedCareers: meta.careers,
    };
  });

  const topTracks = [...trackScores].sort((a, b) => b.score - a.score).slice(0, 3);

  const favoriteElectives = ALL_ELECTIVE_COURSES.filter((c) => part2Courses[c.id]?.top5)
    .map((c) => ({
      code: c.code,
      name: c.name,
      score: part2Courses[c.id]?.score ?? null,
      top5: true,
    }))
    .slice(0, 5);

  let tierLabel = 'ควรสำรวจความถนัดเพิ่มเติม';
  let tierTone: StudentAptitudeResult['tierTone'] = 'explore';
  let tierSummary =
    'ความสนใจต่อสายสังคมศาสตร์ยังอยู่ในระดับเริ่มต้น แนะนำให้ลองพูดคุยกับครูแนะแนวและสำรวจรายวิชาที่น่าสนใจเพิ่มเติมเพื่อค้นหาแนวทางที่ใช่';

  if (overallPct >= 80) {
    tierLabel = 'ความถนัดและแรงจูงใจสูงมาก (เหมาะมากกับ SSP)';
    tierTone = 'high';
    tierSummary =
      'คุณมีพื้นฐาน ความชอบ รายวิชา และเป้าหมายอาชีพที่สอดคล้องกับแผนการเรียนสังคมศาสตร์ (SSP) อย่างชัดเจน พร้อมต่อยอดสู่ระดับอุดมศึกษาและเส้นทางอาชีพเฉพาะทาง';
  } else if (overallPct >= 65) {
    tierLabel = 'ความถนัดระดับสูง (เหมาะกับแผน SSP)';
    tierTone = 'good';
    tierSummary =
      'คุณมีแนวโน้มถนัดและสนใจด้านสังคมศาสตร์ในระดับดี สามารถพัฒนาจุดแข็งเฉพาะทางและสะสมผลงาน Portfolio เพื่อเป้าหมายคณะที่ต้องการได้';
  } else if (overallPct >= 48) {
    tierLabel = 'ความถนัดระดับปานกลาง (มีศักยภาพต่อยอดได้)';
    tierTone = 'moderate';
    tierSummary =
      'คุณมีความสนใจบางด้านในสายสังคมศาสตร์ หากได้ลองเรียนรู้ผ่านกิจกรรมปฏิบัติจริงและเลือกกลุ่มวิชาที่ตรงใจจะช่วยเพิ่มความชัดเจนในการตัดสินใจได้มากขึ้น';
  }

  return {
    overallPct,
    tierLabel,
    tierTone,
    tierSummary,
    dimensions,
    trackScores,
    topTracks,
    favoriteElectives,
  };
}
