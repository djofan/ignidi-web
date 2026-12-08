import type { Metadata } from 'next';
import { socialMetadata } from '@/lib/site';
import { LabsHome } from '@/components/labs-home';
export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { ...socialMetadata, url: '/' },
};
export default function Home() { return <LabsHome />; }
