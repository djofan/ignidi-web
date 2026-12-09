// Keep drafts server-side: imported by CaseStudies through app/page.tsx.
// Enable only after the owner has supplied and approved the evidence below.
export const SHOW_CASE_STUDY = false;

export type CaseStudy = {
  id: string;
  title: string;
  context: string;
  problem: string;
  work: string;
  result: string;
  evidence: string;
  approved: boolean;
};

export const caseStudies: CaseStudy[] = [
  {
    id: 'insan-peduli-lazsip',
    title: 'Ekosistem Insan Peduli / LAZSIP',
    context: 'ERP, Academy, halaman Lazsip, dan Sarsip tersedia melalui tautan di portofolio.',
    problem: '[ISI: masalah awal dan alur kerja yang telah dikonfirmasi]',
    work: '[ISI: lingkup pekerjaan Ignidi yang telah dikonfirmasi]',
    result: '[ISI: sebelum -> sesudah, misal waktu rekap laporan]',
    evidence: '[ISI: sumber pengukuran, periode, dan izin publikasi]',
    approved: false,
  },
];

export function publishableCaseStudies(studies = caseStudies, enabled = SHOW_CASE_STUDY) {
  if (!enabled) return [];
  return studies.filter(study => study.approved &&
    [study.title, study.context, study.problem, study.work, study.result, study.evidence]
      .every(value => value.trim().length > 0 && !/\[ISI:/i.test(value)));
}
