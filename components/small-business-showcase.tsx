"use client";

import { useState } from 'react';
import { ArrowRight, Plus, RotateCcw } from 'lucide-react';
import { exampleMenus, initialSmallBusinessInput, simulateSmallBusiness, type SmallBusinessInput } from '@/lib/small-business-demo';

const flow = [
  ['Landing page', 'Kenalkan menu dan arahkan pemesanan.'],
  ['Form pesanan', 'Pilih menu dan jumlah contoh.'],
  ['Rekap ke Sheet', 'Lihat bentuk rekap otomatisnya.'],
  ['Kalender konten', 'Siapkan ide untuk menghidupkan halaman.'],
];

export function SmallBusinessShowcase() {
  const [input, setInput] = useState<SmallBusinessInput>({ ...initialSmallBusinessInput });
  const [result, setResult] = useState<ReturnType<typeof simulateSmallBusiness> | null>(null);
  function update(key: keyof SmallBusinessInput, value: string) {
    setInput(previous => ({ ...previous, [key]: value }));
    setResult(null);
  }
  return (
    <section id="bisnis-kecil" className="section small-business-section" aria-labelledby="small-business-heading">
      <div className="shell">
        <div className="section-heading"><div><p className="eyebrow">LANGKAH KECIL YANG SALING TERHUBUNG</p><h2 id="small-business-heading">Paket untuk<br /><em>bisnis kecil.</em></h2></div><p>Contoh alur untuk usaha kuliner rumahan: halaman penawaran, pencatatan pesanan, dan rencana konten dalam satu gambaran. Lingkup penerapan dibahas sesuai kebutuhan.</p></div>
        <ol className="small-business-flow" aria-label="Alur contoh bisnis kecil">{flow.map(([title, text], index) => <li key={title}><span className="mono">0{index + 1}</span><h3>{title}</h3><p>{text}</p>{index < flow.length - 1 && <ArrowRight size={18} aria-hidden="true" />}</li>)}</ol>
        <div className="small-business-layout">
          <article className="small-business-landing">
            <span className="example-badge">Ilustrasi landing page</span><p className="mono">CONTOH USAHA KULINER RUMAHAN</p>
            <h3>Menu rumahan.<br /><em>Mudah ditemukan.</em></h3><p>Kenalkan menu, jelaskan cara memesan, dan berikan satu tempat untuk mengisi pesanan.</p>
            <div className="small-business-menu">{exampleMenus.map(menu => <span key={menu}>{menu}<Plus size={16} aria-hidden="true" /></span>)}</div>
            <p className="small-business-note">Ilustrasi usaha dan menu, bukan klien atau pesanan nyata. Tidak ada harga jual atau stok sungguhan di demo ini.</p>
          </article>
          <div className="small-business-demo">
            <span className="example-badge">Simulasi lokal · data dummy</span><h3 id="small-business-form-heading">Coba alurnya.</h3>
            <p id="small-business-demo-note" className="small-business-note">Gunakan data contoh. Form ini tidak membuat pesanan, menghubungkan Google Sheets, atau memublikasikan konten. Hasil hilang saat halaman dimuat ulang.</p>
            <form className="small-business-form" aria-labelledby="small-business-form-heading" aria-describedby="small-business-demo-note" noValidate onSubmit={event => { event.preventDefault(); setResult(simulateSmallBusiness(input)); }}>
              <div><label htmlFor="small-business-label">Label pesanan contoh</label><input id="small-business-label" value={input.label} maxLength={60} autoComplete="off" onChange={event => update('label', event.target.value)} /></div>
              <div><label htmlFor="small-business-menu">Menu contoh</label><select id="small-business-menu" value={input.menu} onChange={event => update('menu', event.target.value)}>{exampleMenus.map(menu => <option key={menu}>{menu}</option>)}</select></div>
              <div><label htmlFor="small-business-quantity">Jumlah porsi contoh</label><input id="small-business-quantity" type="number" min={1} max={50} step={1} value={input.quantity} aria-describedby="small-business-quantity-hint" onChange={event => update('quantity', event.target.value)} /><p id="small-business-quantity-hint" className="small-business-note">1–50 porsi, hanya untuk simulasi.</p></div>
              <div className="small-business-actions"><button className="button small" type="submit">Simulasikan pesanan <ArrowRight size={16} aria-hidden="true" /></button><button className="automation-reset" type="button" onClick={() => { setInput({ ...initialSmallBusinessInput }); setResult(null); }}><RotateCcw size={15} aria-hidden="true" />Reset demo</button></div>
            </form>
            <p className="small-business-status" role={result && !result.ok ? 'alert' : 'status'} aria-live="polite">{result ? result.ok ? 'Rekap dan ide konten contoh siap ditinjau. Tidak ada data yang dikirim ke luar.' : result.error : 'Ubah menu atau jumlah, lalu jalankan simulasi untuk melihat hasil.'}</p>
            {result?.ok && <div className="small-business-output">
              <table><caption>Rekap contoh · tampilan seperti Sheet</caption><thead><tr><th scope="col">Label</th><th scope="col">Menu</th><th scope="col">Porsi</th></tr></thead><tbody><tr><td>{result.row.label}</td><td>{result.row.menu}</td><td>{result.row.quantity}</td></tr></tbody></table>
              <h4>Contoh kalender konten</h4><ul>{result.calendar.map(item => <li key={item.day}><strong>{item.day}</strong><span>{item.idea}</span></li>)}</ul>
              <p className="small-business-note">Kalender ini memakai template lokal berdasarkan menu yang dipilih. Belum diposting. Menjalankan ulang mengganti hasil contoh sebelumnya.</p>
            </div>}
          </div>
        </div>
        <div className="small-business-cta"><p>Mulai dari alur yang paling sering kamu kerjakan.</p><a className="button" href="#kontak">Bahas usaha kecilmu <Plus size={17} aria-hidden="true" /></a></div>
      </div>
    </section>
  );
}
