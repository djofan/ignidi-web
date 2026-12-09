import { Check, MessageCircle } from 'lucide-react';
import { publicPackagePrice, servicePackages } from '@/lib/service-packages';
import { whatsappUrl } from '@/lib/contact';

export function ServicePackages() {
  return (
    <section id="paket" className="section shell" aria-labelledby="packages-heading">
      <div className="section-heading"><div><p className="eyebrow">MULAI SATU LANGKAH. LANJUT SESUAI ARAH.</p><h2 id="packages-heading">Paket layanan.<br /><em>Ikuti kebutuhanmu.</em></h2></div><p>Pilih satu kebutuhan, rangkai beberapa layanan, atau lanjutkan lewat pengelolaan bulanan. Biaya dan jadwal final mengikuti lingkup yang kita sepakati.</p></div>
      <div className="package-grid">{servicePackages.map(plan => (
        <article key={plan.id} className="package-card" aria-labelledby={`package-${plan.id}`}>
          <p className="mono">{plan.model}</p><h3 id={`package-${plan.id}`}>{plan.name}</h3><p className="package-audience">{plan.audience}</p>
          <ul>{plan.includes.map(item => <li key={item}><Check size={16} aria-hidden="true" /><span>{item}</span></li>)}</ul>
          <div className="package-bottom"><p className="package-price">{publicPackagePrice(plan.price)}</p><a className="button small" href={`${whatsappUrl}?text=${encodeURIComponent(`Halo Ignidi, aku ingin membahas estimasi paket ${plan.name} untuk bisnisku.`)}`} target="_blank" rel="noopener noreferrer" aria-label={`Bahas ${plan.name} melalui WhatsApp, tab baru`}><MessageCircle size={16} aria-hidden="true" />Bahas {plan.name}</a></div>
        </article>
      ))}</div>
      <p className="package-scope-note">Jumlah materi, kapasitas perawatan, jadwal, dan batas pekerjaan dibahas sebelum mulai. Paket ini adalah pilihan lingkup awal untuk percakapan kita.</p>
    </section>
  );
}
