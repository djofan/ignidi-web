import type { Metadata } from 'next';
import { socialMetadata } from '@/lib/site';
import { LabsHome } from '@/components/labs-home';
import { CaseStudies } from '@/components/case-studies';
export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { ...socialMetadata, url: '/' },
};
export default function Home() { return <LabsHome caseStudies={<CaseStudies />} />; }
