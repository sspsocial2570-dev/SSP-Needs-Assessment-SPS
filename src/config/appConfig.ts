import heroBannerImg from '../assets/images/ssp_hero_banner_1798022470022.jpg';
import studentsSeminarImg from '../assets/images/ssp_students_seminar_1798022470370.jpg';

/**
 * Central application settings for the Social Science Program (SSP)
 * Needs Assessment System — Sikhoraphum Phisai School.
 */
export const APP_CONFIG = {
  schoolName: 'โรงเรียนศีขรภูมิพิสัย',
  officeName: 'สำนักงานเขตพื้นที่การศึกษามัธยมศึกษาสุรินทร์',
  programName: 'แผนการเรียนสังคมศาสตร์ (Social Science Program : SSP)',
  programShort: 'SSP',
  badgeLabel: 'WORLD CLASS STANDARD SCHOOL',
  assessmentTitle:
    'แบบประเมินความต้องการที่จำเป็นของผู้เรียน เพื่อการพัฒนาหลักสูตรแผนการเรียนสังคมศาสตร์ (Social Science Program : SSP) ระดับมัธยมศึกษาตอนปลาย',

  // Dashboard Admin Login Gate (UI access; live Firestore sync still uses verified Google Auth)
  adminUsername: 'social',
  adminPassword: 'social',
  adminEmail: 'sspsocial2570@gmail.com',

  // Optional Google Apps Script Web App URL for dual-writing to Google Sheets.
  // Leave blank to use Firebase Firestore + localStorage fallback.
  googleSheetsWebAppUrl: import.meta.env.VITE_GOOGLE_SHEETS_WEBHOOK_URL || '',

  // LocalStorage keys
  storageKeys: {
    draft: 'ssp_survey_draft_v1',
    submissions: 'ssp_survey_submissions_v1',
    demoEnabled: 'ssp_demo_enabled_v1',
    dashboardUnlocked: 'ssp_dashboard_unlocked_v1',
  },

  // Bundled editorial image assets (hashed automatically by Vite for Vercel)
  assets: {
    heroBanner: heroBannerImg,
    studentsSeminar: studentsSeminarImg,
  },
} as const;
