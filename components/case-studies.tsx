import { Plus } from 'lucide-react';
import { caseStudies, publishableCaseStudies } from '@/lib/case-studies';

export function CaseStudies() {
  const published = publishableCaseStudies();
  return (
    <section id="studi-kasus" className="section shell" aria-labelledby="case-studies-heading">
      <div className="section-heading">
        <div><p className="eyebrow">MASALAH / LANGKAH / PERUBAHAN</p><h2 id="case-studies-heading">Studi kasus.<br /><em>Jejak sebuah proses.</em></h2></div>
        <p>Kenali titik awal, apa yang dikerjakan, dan cara memeriksa perubahannya. Detail pekerjaan dan hasil ditampilkan setelah terverifikasi.</p>
      </div>
      <div className="study-grid">
        {published.length ? published.map(study => (
          <article className="study-card" key={study.id}>
            <p className="mono">STUDI KASUS TERVERIFIKASI</p><h3>{study.title}</h3><p className="study-context">{study.context}</p>
            <ol className="study-steps">{[['Masalah', study.problem], ['Yang dikerjakan', study.work], ['Hasil', study.result]].map(([title, text]) => <li key={title}><h4>{title}</h4><p>{text}</p></li>)}</ol>
            <p className="study-evidence">Dasar pengukuran: {study.evidence}</p>
            <a href="#kontak" className="text-link">Bahas kebutuhan serupa <Plus size={15} aria-hidden="true" /></a>
          </article>
        )) : (
          <article className="study-card study-template">
            <span className="example-badge">Contoh format</span><h3>{caseStudies[0]?.title ?? 'Ekosistem Insan Peduli / LAZSIP'}</h3>
            <p className="study-context">Contoh penyusunan studi kasus dari tautan ERP, Academy, Lazsip, dan Sarsip di portofolio. Detail pekerjaan dan hasil belum dipublikasikan.</p>
            <ol className="study-steps">
              <li><h4>Masalah</h4><p>Kondisi awal dan hambatan yang perlu dikonfirmasi.</p></li>
              <li><h4>Yang dikerjakan</h4><p>Lingkup dan langkah pengerjaan yang perlu diverifikasi.</p></li>
              <li><h4>Hasil</h4><p>Perbandingan sebelum–sesudah, beserta sumber dan periode pengukurannya.</p></li>
            </ol>
            <p className="study-evidence">Ini contoh struktur, bukan klaim hasil proyek. Kartu hasil nyata menunggu data dan persetujuan publikasi.</p>
            <a href="#kontak" className="text-link">Bahas kebutuhan bisnismu <Plus size={15} aria-hidden="true" /></a>
          </article>
        )}
      </div>
    </section>
  );
}
