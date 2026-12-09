# Ignidi Labs

Studio digital dengan tiga layanan: Web Building, Otomasi, dan Manajemen Sosial Media.

Domain utama: https://ignidi.com. Host www diarahkan permanen ke domain utama dengan path/query yang sama. Metadata, canonical homepage, Open Graph/Twitter, robots.txt dan sitemap memakai domain ini. Panduan pembaruan VPS, konfigurasi Nginx serta aktivasi DNS/HTTPS berada pada [ops/vps/README.md](ops/vps/README.md). Kesiapan source bukan bukti domain/sertifikat sudah aktif; deployment dan DNS perlu diverifikasi terpisah.

## Menjalankan

- `npm install`
- `npm run dev`
- `npm run build` untuk validasi produksi

## Struktur

- `components/labs-home.tsx`: landing page, filter portofolio, simulasi otomasi dan contoh konten sosial media.
- `lib/projects.ts`: data empat proyek konsep.
- `app/showcase/[slug]/page.tsx`: halaman masing-masing showcase.
- `components/showcase-demo.tsx`: simulasi pemilihan menu, jadwal, produk, atau dukungan.
- `app/globals.css`: identitas gelap/oranye Ignidi dan tema showcase responsif.

Demo internal dilabeli dengan data contoh; kartu website dan akun sosial media menautkan situs eksternal. Simulasi tidak mengirim pesanan, janji konsultasi, pembayaran, donasi, atau data ke layanan luar. Kontak: https://www.instagram.com/ignidi.labs/

Folder komponen section lama dipertahankan sebagai arsip implementasi sebelumnya; landing aktif memakai LabsHome. Fokus roadmap 1–2 telah diterapkan. Integrasi otomasi eksternal, CMS, dan publikasi konten bukan bagian demo lokal ini.

Logo resmi: public/ignidi-labs.jpeg. Kontak WhatsApp: https://wa.me/6282113401340. Telepon: 0821-1340-1340.

## Showcase website aktif

Empat kartu website di landing page memakai `lib/website-showcases.ts` dan membuka tautan eksternal di tab baru:
- Solidaritas Insan Peduli: https://erp.lazsip.or.id/
- Insan Academy (LMS): https://erp.lazsip.or.id/academy
- Lazsip: https://erp.lazsip.or.id/lazsip
- Sarsip: https://erp.lazsip.or.id/sarsip

Visual kartu adalah ilustrasi, bukan screenshot situs. Empat demo lama tetap tersedia lewat URL `/showcase/...` untuk menjaga tautan lama, tetapi sudah diganti di landing page. Simulasi otomasi dan contoh sosial media tetap memakai data dummy.

## Kapabilitas dan sosial media

- `components/capabilities.tsx`: tab kapabilitas tiga layanan dengan navigasi keyboard.
- `components/social-services.tsx`: enam rincian layanan sosial media, lima tahap kerja, dan empat contoh tautan akun dari pengguna.
- Landing page mempertahankan website showcase serta demo otomasi dan konten sebelumnya. Filter sosial media memuat empat akun eksternal dan satu simulasi konten.
- Akun eksternal ditampilkan sebagai contoh tanpa klaim statistik atau hasil pengelolaan.

## Automation Lab: sepuluh kasus dengan input yang bisa diubah

- `lib/automation-cases.ts`: definisi field, preset, dan sumber pola setiap kasus.
- `lib/automation-engine.ts`: fungsi murni untuk validasi, percabangan, perhitungan, dan log hasil.
- `components/automation-examples.tsx`: form input, eksekusi, reset, log keputusan, hasil JSON yang bisa diunduh, serta tautan referensi.
- `tests/automation.test.mjs`: uji aturan dan kondisi batas. Jalankan `node --test tests/automation.test.mjs` dengan Node 22.18+ atau Node 24.

Kasus: deduplikasi lead, saldo tagihan, restok, rekap transaksi, progres belajar, routing tiket, approval pengeluaran, deduplikasi event pesanan, normalisasi kontak, serta retry endpoint dengan backoff. Jumlah filter mengikuti jumlah kasus.

Hasil dihitung dari input; tidak memakai keluaran preset statis. ID event pesanan disimpan hanya di memori kartu yang terbuka. Pergantian filter atau refresh menghapus memori; deduplikasi lintas sesi membutuhkan database dan kunci unik saat integrasi produksi.

Sumber pola yang ditinjau:

- [n8n](https://github.com/n8n-io/n8n): [Remove Duplicates](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.removeduplicates/), [If](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.if/), [Summarize](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.summarize/).
- [Activepieces](https://github.com/activepieces/activepieces): [Building Flows](https://www.activepieces.com/docs/flows/building-flows), pemicu, tindakan, serta percabangan alur.
- [Windmill](https://github.com/windmill-labs/windmill): [approval](https://www.windmill.dev/docs/flows/flow_approval) dan [retry](https://www.windmill.dev/docs/flows/retries).

Kode mesin aturan ditulis untuk Ignidi, berdasarkan konsep dokumentasi. Tidak menyalin atau menjalankan engine ketiga repo, mengimpor template native, atau menyatakan afiliasi. Penyesuaian aturan kasus (batas nominal, SLA tiket, kriteria retry) adalah contoh kebijakan Ignidi, bukan default repo. Semua integrasi luar adalah rancangan penerapan, bukan koneksi aktif. Tidak ada API, akun, pesan, stok, pembayaran, atau data produksi yang diakses. Retry hanya menghitung jejak respons serta jeda contoh, tidak menjalankan jaringan atau menunggu sungguhan. Unduhan JSON berisi laporan simulasi, bukan workflow yang dapat langsung diimpor ke platform lain.

## Motion / GSAP

`components/use-ignidi-motion.ts` mengatur animasi hero per baris, reveal section/kartu via ScrollTrigger, indikator scroll, parallax poster dan latar ember untuk desktop, tilt poster serta tombol magnetis untuk pointer presisi. `app/globals.css` menambahkan hover, transisi tab, dan transisi hasil demo.

- Scroll tetap native; form tidak dipin atau dipindahkan saat pointer bergerak.
- `gsap.matchMedia` menghormati `prefers-reduced-motion` dan membersihkan animasi saat preferensi atau breakpoint berubah.
- Filter portofolio mendaftarkan ulang reveal hanya untuk kartu, tanpa mengulang hero. ResizeObserver memperbarui posisi pemicu ketika log/form/disclosure mengubah tinggi halaman.
- Semua konten tampil tanpa JavaScript. Animasi serta event listener dibersihkan saat komponen dilepas.
- Build produksi dan TypeScript lolos. Preview dicek pada desktop dan lebar 390px; filter dan perubahan input stok tetap menghasilkan kalkulasi yang benar.

## Background Ignidi

`components/living-background.tsx` menambahkan backdrop fixed dengan pola grid, enam jalur sirkuit, arus cahaya, dua glow oranye, dan dua puluh percikan kecil berbasis SVG/GSAP. Section utama memakai warna semi-transparan; kartu dan form tetap memiliki latar solid. Tombol Gerak latar dapat menjeda/melanjutkan timeline tanpa mengulang posisi. Timeline dijeda saat dokumen tersembunyi dan dimatikan untuk prefers-reduced-motion. Pada ponsel, jumlah percikan yang terlihat dikurangi. Semua dekorasi memakai aria-hidden dan pointer-events none.

## Homepage: positioning AI dan data yang belum dipublikasikan

Hero dan metadata menjelaskan bantuan AI, dengan keputusan dan tinjauan akhir oleh tim Ignidi. Homepage tetap memakai satu h1/tagline asli, seluruh section lama, serta seluruh tautan portofolio website/sosial yang sudah ada. Demo bisnis kecil hanya melakukan simulasi browser dengan input contoh; tidak memakai API, penyimpanan, Google Sheets, atau publikasi nyata. Kalender kontennya memakai template lokal, bukan panggilan model AI.

Studi kasus dan paket dirender sebagai Server Components melalui app/page.tsx, lalu dipasang pada slot di LabsHome. Draf dan harga placeholder tidak dikirim sebagai data ke komponen client. Untuk menampilkan kasus nyata, isi array di lib/case-studies.ts, dapatkan persetujuan pemilik, set approved: true, lalu aktifkan SHOW_CASE_STUDY. Pemeriksaan kelengkapan tetap menolak string kosong atau placeholder meskipun flag sudah aktif. Sementara itu pengunjung melihat kartu berlabel “Contoh format”, tanpa klaim hasil.

Harga paket di lib/service-packages.ts belum diisi. Selama nilai kosong atau masih berupa placeholder, tampilan publik menggunakan “Hubungi untuk estimasi”. Jumlah pekerjaan, durasi, dan frekuensi layanan belum dijanjikan; semuanya mengikuti lingkup yang disepakati.

### TODO data pemilik (seluruh placeholder homepage)

- [ ] Studi kasus — `[ISI: masalah awal dan alur kerja yang telah dikonfirmasi]`.
- [ ] Studi kasus — `[ISI: lingkup pekerjaan Ignidi yang telah dikonfirmasi]`.
- [ ] Studi kasus — `[ISI: sebelum -> sesudah, misal waktu rekap laporan]`; isi kondisi awal/akhir dengan satuan yang sama.
- [ ] Studi kasus — `[ISI: sumber pengukuran, periode, dan izin publikasi]`.
- [ ] Starter — `[ISI: mulai dari Rp... untuk Starter]`.
- [ ] Growth — `[ISI: mulai dari Rp... untuk Growth]`.
- [ ] Retainer — `[ISI: mulai dari Rp... per bulan untuk Retainer]`.

Setelah data studi kasus lengkap, tinjau kembali persetujuan publikasi sebelum mengaktifkan flag. Tidak ada placeholder angka hasil, testimoni, nama klien baru, atau statistik yang ditampilkan kepada pengunjung.
