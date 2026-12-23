import {
  ALL_ELECTIVE_COURSES,
  NEEDS_ITEMS,
  NEEDS_SUB_TABS,
  POST_DECISION_OPTIONS,
  isLowerSecondary,
  isUpperSecondary,
} from '../data/surveySchema';
import type {
  AnalyticsFilterState,
  NeedsSubTabId,
  PNIItemResult,
  PrePostPairComparison,
  SurveySubmission,
} from '../types/survey';

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function stdDev(values: number[], avg: number): number {
  if (values.length <= 1) return 0;
  const variance = values.reduce((acc, v) => acc + (v - avg) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

export function getInterestNumericScore(label: string): number {
  const found = POST_DECISION_OPTIONS.find((o) => o.id === label);
  return found ? found.score : 0;
}

export function filterSubmissions(
  items: SurveySubmission[],
  filters: AnalyticsFilterState,
): SurveySubmission[] {
  return items.filter((item) => {
    if (!filters.includeDemo && item.isDemo) return false;
    if (filters.round !== 'all' && item.round !== filters.round) return false;
    if (filters.gradeGroup === 'lower' && !isLowerSecondary(item.gradeLevel)) return false;
    if (filters.gradeGroup === 'upper' && !isUpperSecondary(item.gradeLevel)) return false;
    if (
      filters.gradeGroup !== 'all' &&
      filters.gradeGroup !== 'lower' &&
      filters.gradeGroup !== 'upper' &&
      item.gradeLevel !== filters.gradeGroup
    ) {
      return false;
    }
    if (filters.gender !== 'all' && item.part1.gender !== filters.gender) return false;
    if (filters.gpax !== 'all' && item.part1.gpax !== filters.gpax) return false;
    return true;
  });
}

export function computePNIItems(items: SurveySubmission[]): PNIItemResult[] {
  const raw: Omit<PNIItemResult, 'rank' | 'isTopPriority'>[] = NEEDS_ITEMS.map((def) => {
    const dVals: number[] = [];
    const iVals: number[] = [];
    for (const s of items) {
      const rating = s.part3Needs[def.id];
      if (rating && typeof rating.d === 'number' && typeof rating.i === 'number') {
        dVals.push(rating.d);
        iVals.push(rating.i);
      }
    }
    const meanD = mean(dVals);
    const meanI = mean(iVals);
    const gap = meanI - meanD;
    const pniModified = meanD > 0 ? gap / meanD : 0;
    return {
      id: def.id,
      code: def.code,
      statement: def.statement,
      subTabId: def.subTabId,
      groupTitle: def.groupTitle,
      n: dVals.length,
      meanD,
      meanI,
      gap,
      pniModified,
      sdD: stdDev(dVals, meanD),
      sdI: stdDev(iVals, meanI),
    };
  });

  const sorted = [...raw].sort((a, b) => b.pniModified - a.pniModified);
  return sorted.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    isTopPriority: idx < 5 && item.n > 0 && item.pniModified > 0,
  }));
}

export interface SubPartPNISummary {
  subTabId: NeedsSubTabId;
  shortLabel: string;
  title: string;
  meanD: number;
  meanI: number;
  gap: number;
  pniModified: number;
}

export function computeSubPartSummaries(pniItems: PNIItemResult[]): SubPartPNISummary[] {
  return NEEDS_SUB_TABS.map((tab) => {
    const group = pniItems.filter((p) => p.subTabId === tab.id && p.n > 0);
    const meanD = mean(group.map((g) => g.meanD));
    const meanI = mean(group.map((g) => g.meanI));
    const gap = meanI - meanD;
    const pniModified = meanD > 0 ? gap / meanD : 0;
    return {
      subTabId: tab.id,
      shortLabel: tab.shortLabel.replace(/\s*\(\d+\)/, ''),
      title: tab.title,
      meanD,
      meanI,
      gap,
      pniModified,
    };
  });
}

export interface CourseStat {
  id: string;
  code: string;
  name: string;
  categoryId: string;
  meanScore: number;
  ratedCount: number;
  unknownCount: number;
  unknownPct: number;
  highInterestPct: number;
  top5Count: number;
  top5Pct: number;
}

export function computeCourseStats(items: SurveySubmission[]): CourseStat[] {
  const denom = items.length || 1;
  return ALL_ELECTIVE_COURSES.map((course) => {
    const scores: number[] = [];
    let unknownCount = 0;
    let totalResponded = 0;
    let top5Count = 0;
    for (const s of items) {
      const r = s.part2Courses[course.id];
      if (!r) continue;
      if (r.top5) top5Count++;
      if (r.unknown) {
        unknownCount++;
        totalResponded++;
      } else if (typeof r.score === 'number') {
        scores.push(r.score);
        totalResponded++;
      }
    }
    const meanScore = mean(scores);
    const highCount = scores.filter((v) => v >= 4).length;
    return {
      id: course.id,
      code: course.code,
      name: course.name,
      categoryId: course.categoryId,
      meanScore,
      ratedCount: scores.length,
      unknownCount,
      unknownPct: totalResponded > 0 ? (unknownCount / totalResponded) * 100 : 0,
      highInterestPct: scores.length > 0 ? (highCount / scores.length) * 100 : 0,
      top5Count,
      top5Pct: (top5Count / denom) * 100,
    };
  }).sort((a, b) => b.top5Count - a.top5Count || b.meanScore - a.meanScore);
}

export interface FrequencyRow {
  label: string;
  count: number;
  pct: number;
}

export function computeSingleChoiceCounts(
  items: SurveySubmission[],
  getter: (s: SurveySubmission) => string,
): FrequencyRow[] {
  const counts = new Map<string, number>();
  let total = 0;
  for (const s of items) {
    const val = getter(s);
    if (!val) continue;
    counts.set(val, (counts.get(val) || 0) + 1);
    total++;
  }
  return Array.from(counts.entries())
    .map(([label, count]) => ({
      label,
      count,
      pct: total > 0 ? (count / total) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

export function computeMultiChoiceCounts(
  items: SurveySubmission[],
  getter: (s: SurveySubmission) => string[],
): FrequencyRow[] {
  const counts = new Map<string, number>();
  const denom = items.length;
  for (const s of items) {
    const vals = getter(s) || [];
    for (const v of vals) {
      if (!v) continue;
      counts.set(v, (counts.get(v) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([label, count]) => ({
      label,
      count,
      pct: denom > 0 ? (count / denom) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

export function computePrePostPairs(items: SurveySubmission[]): PrePostPairComparison[] {
  const byKey = new Map<string, { pre?: SurveySubmission; post?: SurveySubmission }>();
  for (const s of items) {
    if (!s.pairKey) continue;
    const entry = byKey.get(s.pairKey) || {};
    if (s.round === 'pre') {
      if (!entry.pre || s.createdAtIso > entry.pre.createdAtIso) entry.pre = s;
    } else {
      if (!entry.post || s.createdAtIso > entry.post.createdAtIso) entry.post = s;
    }
    byKey.set(s.pairKey, entry);
  }

  const avgDI = (sub: SurveySubmission, key: 'd' | 'i') => {
    const vals: number[] = [];
    for (const r of Object.values(sub.part3Needs)) {
      if (typeof r?.[key] === 'number') vals.push(r[key] as number);
    }
    return mean(vals);
  };

  const pairs: PrePostPairComparison[] = [];
  for (const [pairKey, entry] of byKey.entries()) {
    if (!entry.pre || !entry.post) continue;
    const preScore = getInterestNumericScore(entry.pre.part5Interest.postGuidanceDecision);
    const postScore = getInterestNumericScore(entry.post.part5Interest.postGuidanceDecision);
    pairs.push({
      pairKey,
      gradeLevel: entry.post.gradeLevel,
      classroom: entry.post.classroom,
      studentNumber: entry.post.studentNumber,
      pre: entry.pre,
      post: entry.post,
      preInterestScore: preScore,
      postInterestScore: postScore,
      deltaInterest: postScore - preScore,
      preMeanD: avgDI(entry.pre, 'd'),
      postMeanD: avgDI(entry.post, 'd'),
      preMeanI: avgDI(entry.pre, 'i'),
      postMeanI: avgDI(entry.post, 'i'),
    });
  }

  return pairs.sort((a, b) => b.deltaInterest - a.deltaInterest);
}
