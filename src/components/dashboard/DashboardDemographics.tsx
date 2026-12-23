import type { SurveySubmission } from '../../types/survey';
import {
  computeMultiChoiceCounts,
  computeSingleChoiceCounts,
  type FrequencyRow,
} from '../../utils/analytics';
import { PrintSectionButton } from './PrintSectionButton';

interface DashboardDemographicsProps {
  items: SurveySubmission[];
}

function RankedBarList({
  id,
  title,
  subtitle,
  rows,
  barColor = '#1D4ED8',
}: {
  id: string;
  title: string;
  subtitle?: string;
  rows: FrequencyRow[];
  barColor?: string;
}) {
  const maxVal = rows.length > 0 ? Math.max(...rows.map((r) => r.pct), 1) : 1;

  return (
    <section id={id} className="print-scope-item bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-heading text-base font-semibold text-[#0B1F3A]">{title}</h3>
          {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
        </div>
        <PrintSectionButton targetId={id} />
      </div>
      {rows.length === 0 ? (
        <p className="text-xs text-[#64748B] py-4">ยังไม่มีข้อมูลในกลุ่มตัวกรองนี้</p>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex items-baseline justify-between gap-3 text-xs sm:text-sm">
                <span className="text-[#0F172A] leading-snug">{row.label}</span>
                <span className="font-medium text-[#0B1F3A] tabular-nums whitespace-nowrap shrink-0">
                  {row.count} <span className="text-[#64748B] font-normal">({row.pct.toFixed(1)}%)</span>
                </span>
              </div>
              <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(row.pct / maxVal) * 100}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function DashboardDemographics({ items }: DashboardDemographicsProps) {
  const gender = computeSingleChoiceCounts(items, (s) => s.part1.gender);
  const gpax = computeSingleChoiceCounts(items, (s) => s.part1.gpax);
  const occupation = computeSingleChoiceCounts(items, (s) => s.part1.familyOccupation);
  const decision = computeSingleChoiceCounts(items, (s) => s.part1.decisionMaker);
  const favStrands = computeMultiChoiceCounts(items, (s) => s.part1.favoriteStrands);
  const disStrands = computeMultiChoiceCounts(items, (s) => s.part1.dislikedStrands);
  const problems = computeMultiChoiceCounts(items, (s) => s.part1.learningProblems);
  const careerGroups = computeMultiChoiceCounts(items, (s) => s.part1.careerGroups);
  const topCareers = computeMultiChoiceCounts(items, (s) => s.part1.futureCareers).slice(0, 8);
  const faculties = computeMultiChoiceCounts(items, (s) => s.part1.targetFaculty).slice(0, 8);
  const admission = computeMultiChoiceCounts(items, (s) => s.part1.admissionChannel);
  const concerns = computeMultiChoiceCounts(items, (s) => s.part1.programConcerns);

  const lowerItems = items.filter((i) => i.gradeLevel === 'ม.1' || i.gradeLevel === 'ม.2' || i.gradeLevel === 'ม.3');
  const upperItems = items.filter((i) => i.gradeLevel === 'ม.4' || i.gradeLevel === 'ม.5' || i.gradeLevel === 'ม.6');
  const m3Interest = computeSingleChoiceCounts(lowerItems, (s) => s.part1.m3TrackInterest);
  const m6Would = computeSingleChoiceCounts(upperItems, (s) => s.part1.m6WouldChooseSSP);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RankedBarList id="dm-gender" title="1.1.2 เพศผู้ตอบแบบสอบถาม" rows={gender} barColor="#0F2A56" />
        <RankedBarList id="dm-gpax" title="1.1.3 เกรดเฉลี่ยสะสมรวม (GPAX)" rows={gpax} barColor="#1D4ED8" />
        <RankedBarList id="dm-occ" title="1.2.1 อาชีพหลักของครอบครัว" rows={occupation} barColor="#0F2A56" />
        <RankedBarList id="dm-dec" title="1.2.2 ผู้ตัดสินใจเลือกแผนการเรียนหลัก" rows={decision} barColor="#1D4ED8" />
        <RankedBarList id="dm-fav" title="1.3.2 สาระสังคมศึกษาที่ชอบมากที่สุด" rows={favStrands} barColor="#0D9488" />
        <RankedBarList id="dm-dis" title="1.3.3 สาระสังคมศึกษาที่ไม่ชอบมากที่สุด" rows={disStrands} barColor="#D97706" />
        <RankedBarList id="dm-prob" title="1.3.4 สภาพปัญหาการเรียนการสอนที่พบ" rows={problems} barColor="#DC2626" />
        <RankedBarList id="dm-adm" title="1.4.6 แนวทางวางแผนสอบเข้ามหาวิทยาลัย" rows={admission} barColor="#2563EB" />
        <RankedBarList id="dm-cgrp" title="1.4.3 กลุ่มอาชีพสายสังคมศาสตร์ที่สนใจ" rows={careerGroups} barColor="#0F2A56" />
        <RankedBarList id="dm-car" title="1.4.4 อาชีพในอนาคตยอดนิยม (8 อันดับแรก)" rows={topCareers} barColor="#1D4ED8" />
        <RankedBarList id="dm-fac" title="1.4.5 คณะ / สาขาวิชาที่สนใจศึกษาต่อ" rows={faculties} barColor="#0D9488" />
        <RankedBarList id="dm-con" title="1.4.8 ข้อกังวลและอุปสรรคต่อแผนสังคมศาสตร์" rows={concerns} barColor="#D97706" />
        <RankedBarList
          id="dm-m3"
          title="1.4.9 ความสนใจเลือกแผน SSP (เฉพาะ ม.1–ม.3)"
          subtitle={`กลุ่ม ม.ต้น: ${lowerItems.length} คน`}
          rows={m3Interest}
          barColor="#1D4ED8"
        />
        <RankedBarList
          id="dm-m6"
          title="1.4.12 หากมีแผนสังคมศาสตร์ตอนจบ ม.3 จะเลือกหรือไม่ (ม.4–ม.6)"
          subtitle={`กลุ่ม ม.ปลาย: ${upperItems.length} คน`}
          rows={m6Would}
          barColor="#0B1F3A"
        />
      </div>
    </div>
  );
}
