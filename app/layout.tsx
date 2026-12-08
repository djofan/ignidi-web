import type { Metadata } from 'next';
import { siteUrl, socialMetadata, twitterMetadata } from '@/lib/site';
import './globals.css';
export const metadata: Metadata = {
 metadataBase: new URL(siteUrl),
 applicationName: 'Ignidi Labs',
 title:'Ignidi Labs — Website, Otomasi & Sosial Media',
 description:'Studio digital di Bekasi untuk Web Building, otomasi proses bisnis, dan manajemen sosial media. Jelajahi proyek konsep dan demo Ignidi Labs.',
 keywords:['Ignidi Labs','jasa pembuatan website','otomasi bisnis','manajemen sosial media','studio digital Bekasi'],
 openGraph: socialMetadata,
 twitter: twitterMetadata,
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="id"><body>{children}</body></html>;}
