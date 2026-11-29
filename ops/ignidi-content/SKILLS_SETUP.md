# Empat skill editorial Ignidi di Hermes

Skill yang dipilih pemilik: product-marketing, content-strategy, social, humanizer. Tiga pertama berasal dari coreyhaines31/marketingskills; humanizer dari blader/humanizer. Sumber dikunci ke commit yang diperiksa pada 2026-11-30, bukan branch main yang bisa berubah. content-skills.lock.json mencatat URL sumber dan SHA256 empat SKILL.md beserta 13 file referensi Markdown yang ditautkan langsung. Tidak menyimpan skill pihak ketiga dalam Git Ignidi, menjalankan script dari skill, memasang SDK publikasi, atau membutuhkan API key baru.

## Penerapan lewat Termius

Jalankan sebagai ignidi-hermes. Jika masih ubuntu, masuk dengan sudo -iu ignidi-hermes dulu.

```bash
set -e
cd ~/ignidi-content-source
git pull --ff-only
cd ops/ignidi-content
bash install_content_skills.sh
```

Pemasang menjalankan tes dan memperbarui plugin review melalui install_review.sh, kemudian memakai CLI resmi `hermes skills install URL --category ignidi --yes` untuk empat URL yang dikunci. Flag yes hanya melewati pertanyaan konfirmasi pemasangan yang sudah diminta pemilik; scanner Hermes tetap berjalan dan tidak ada --force. Jika scanner/fetch menolak, proses berhenti dengan keluaran penyebab dari Hermes. Jangan menonaktifkan scanner, mengubah trust, atau memakai --force untuk meneruskan proses.

Setelah semua file cocok dengan sumber yang diperiksa, pemasang menyimpan catatan ready pada state privat dan memperbarui job ignidi-daily-review yang sama dengan empat --skill. Schedule produksi tetap 0 21 * * * pada Asia/Jakarta, acuan posting manual 09.00 besok, tujuan Telegram tetap DM pemilik. Tidak membuat job kedua, menjalankan cron run, menyetujui konten, mengunggah gambar, atau memanggil Buffer/Cloudinary/Meta saat setup. Proses/direktori Rama dan website tidak diubah.

Target skill: ~/.hermes/skills/ignidi/product-marketing, ignidi/content-strategy, ignidi/social, ignidi/humanizer. Folder tujuan yang sudah ada tanpa catatan pemasang ditolak, bukan ditimpa. Instalasi yang terputus dapat dijalankan ulang: file yang sudah terverifikasi dipakai kembali, tanpa memasang ulang atau menghapus antrean. Versi berbeda, file berubah, file tambahan, dukungan yang hilang, atau symlink menghentikan verifikasi. Jika ada instalasi nama sama dari sumber lain, Hermes dapat menolak pemasangan; periksa hasilnya tanpa memaksa overwrite.

## Cara skill dipakai oleh konten harian

Job memuat empat path skill secara eksplisit dan membaca skill-workflow.md. Konteks brand sudah ada pada brand-context/product-marketing.md dan brand-context/brand.md, berdasarkan fakta dan gaya yang diberikan pemilik. Dokumen ini menggantikan lokasi default .agents pada skill untuk run Ignidi; tidak perlu membuat konteks di home/repo user lain atau mewawancarai pemilik pada setiap cron.

1. product-marketing membaca layanan, audiens, tujuan, suara brand, dan batas bukti.
2. content-strategy memilih satu angle berdasarkan pilar plan dan riwayat konten.
3. social menulis caption IG serta tulisan Threads yang mandiri, dengan format/batas studio.
4. humanizer menyunting hasil akhir dalam bahasa Indonesia informal, tanpa mengubah fakta atau menambah klaim.

Baru setelah itu agent merender satu JPEG Ignidi, submit batch, dan mengirim review Telegram. Tidak mengganti layout/logo, membuat carousel/video tambahan, menambah frekuensi, mengirim DM/komentar ke akun lain, atau menjalankan contoh perintah referensi. Bagian generik social tentang publishing/scheduling tidak berlaku sebagai izin untuk Ignidi. Agent tidak memanggil API Buffer. Handler /setuju pemilik tetap satu-satunya handoff yang disediakan ke Drafts Buffer, tanpa dueAt. Posting dari HP tetap manual.

Revisi memakai empat skill untuk perubahan yang diminta, mempertahankan tanggal tujuan/metadata induk, dan memerlukan review baru. Draf yang sudah ada tidak diedit atau dikirim ulang hanya karena pemasangan skill ini.

## Verifikasi

```bash
python3 content_skills.py check --require
hermes skills list --source hub --enabled-only
hermes cron list
hermes cron status
```

Harapan: ready=true dan empat path ignidi, empat skill enabled di profil default, satu job dengan Skills berisi empat path tersebut, schedule 21.00 WIB dan ticker sehat. Job paused tidak diaktifkan ulang oleh setup: periksa alasan jika statusnya paused. Verifikasi file/field job tidak membuktikan keluaran LLM memakai skill dengan baik; periksa preview baru pada run berikutnya sebelum menyetujui. Tes lokal menggunakan fixture dan CLI tiruan tanpa jaringan. Pemasangan VPS baru dapat dinyatakan selesai setelah hasil pemeriksaan VPS terlihat/dikonfirmasi pemilik.

Jika ingin tes manual, gunakan hermes cron run ignidi-daily-review, lalu periksa Telegram. Bila batch tujuan sudah ada, job melewati pengiriman yang sudah terkonfirmasi; itu tidak membuktikan empat skill membuat konten baru. Jangan menghapus batch/riwayat untuk memaksa tes. Tunggu batch tanggal berikutnya jika ingin menilai hasil penulisan baru.

Sebelum pemasangan diaktifkan, receipt yang belum ada mempertahankan alur lama dan ringkasan wajib menyebut skill belum aktif. Receipt parsial/rusak atau file yang berubah setelah aktivasi membuat proses berhenti untuk pemeriksaan. Jangan mengklaim ready jika belum.

Rujukan:
- https://hermes-agent.nousresearch.com/docs/user-guide/features/skills
- https://github.com/coreyhaines31/marketingskills
- https://github.com/blader/humanizer
