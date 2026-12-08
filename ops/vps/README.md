# Ignidi di VPS dan domain ignidi.com

Target: VPS 43.157.207.203, aplikasi Next.js pada 127.0.0.1:3000, Nginx publik dan service ignidi-labs.service milik ubuntu. Domain utama aplikasi adalah https://ignidi.com. Script di folder ini tidak memasang atau mengubah bot/jadwal Hermes, akun Rama, atau direktori /home/rama.

## 1. Perbarui website terlebih dahulu

Gunakan sesi Termius sebagai **ubuntu**, bukan sesi ignidi-hermes. Checkout website yang digunakan adalah /home/ubuntu/ignidi-web. Repository konten pada /home/ignidi-hermes/ignidi-content-source merupakan checkout lain dan bukan lokasi deployment website.

```bash
set -e
cd /home/ubuntu/ignidi-web
git pull --ff-only origin main
bash ops/vps/update-web.sh
bash ops/vps/prepare-domain.sh
```

update-web.sh memerlukan layanan website yang sudah ada dengan User=ubuntu. Jika path/user/branch berbeda, script berhenti agar operator memeriksa instalasi yang sebenarnya. Ia tidak membuat ulang service milik user lain. Pembaruan frontend meliputi landing, demo, portofolio, logo dan animasi pada HEAD Git terbaru, beserta metadata domain/robots/sitemap. Tidak ada perubahan desain atau publikasi konten sosial.

Build dilakukan dari git archive pada direktori sementara, memakai npm ci dan next build dalam transient systemd unit khusus Ubuntu. Batas build MemoryHigh=1536M, MemoryMax=2G, CPUQuota=150%; tidak mengubah limit layanan yang sudah ada. Perangkat Node/npm perlu tersedia pada user ubuntu. File .env dan state konten yang tidak dilacak Git tidak disalin; website ini tidak memerlukan credential Buffer/Telegram/Cloudinary.

Snapshot build berada di dalam checkout (.deploy/build.*), sehingga terdapat package-lock.json pada snapshot dan direktori induknya. next.config.ts menetapkan outputFileTracingRoot dan turbopack.root ke working directory proyek agar deteksi workspace Next.js tidak mengambil lockfile induk dan menaruh server.js pada subdirektori standalone. Jalankan npm run build dari root proyek; paket yang diharapkan memiliki .next/standalone/server.js langsung pada root output.

Jika build gagal, versi yang sedang berjalan belum diganti. Jika build berhasil, file standalone Next.js, public dan .next/static ditempatkan pada release terpisah. Symlink .deploy/current diganti lalu hanya service ignidi-labs.service dimulai ulang. Drop-in 20-ignidi-release.conf mengubah WorkingDirectory, ExecStart dan environment runtime localhost:3000; pengaturan resource/keamanan lain tetap dari unit yang sudah ada. Jika pemeriksaan HTTP sesudah restart gagal, script mencoba mengembalikan symlink/drop-in sebelumnya dan memulai ulang service itu. Ada jeda singkat saat restart; ini bukan rolling deployment tanpa downtime. Backup/release lama dipertahankan; direktori build sementara dibersihkan dalam path yang dibatasi.

prepare-domain.sh menambahkan satu virtual host HTTP untuk ignidi.com/www ke upstream yang sama. File virtual host lain tidak dihapus, sehingga akses IP yang sudah ada tetap mengikuti konfigurasinya. Konfigurasi domain yang sudah ada tidak ditimpa (terutama sesudah Certbot menambahkan HTTPS). Jika domain sudah disebut pada file lain, periksa konfigurasi sebelum membuat duplikat. Script menjalankan nginx -t sebelum reload dan memeriksa respons dengan Host domain dari localhost. Ia belum mengubah DNS atau meminta sertifikat.

Harapan hasil: layanan website active, pemeriksaan virtual host menampilkan judul Ignidi Labs, dan commit/release yang aktif tercetak. Penerapan di VPS baru terverifikasi setelah keluaran proses tersebut atau pemeriksaan situs nyata tersedia.

update-web.sh mencetak setiap tahap dan pesan DEPLOY BERHASIL setelah aktivasi dan pemeriksaan HTTP selesai. Jika ada perintah yang gagal, ia menampilkan tahap/baris/kode kegagalan. Perubahan lokal pada file tracked ditampilkan dengan git status dan tidak ditimpa. Saat troubleshooting, simpan keluaran seluruh proses agar error build tidak tertukar dengan hasil curl dari aplikasi lama:

```bash
bash -o pipefail -c 'bash ops/vps/update-web.sh 2>&1 | tee /home/ubuntu/ignidi-web-deploy.log'
```

Jika proses gagal, kirim bagian akhir log yang memuat pesan error. Commit checkout yang terbaru belum membuktikan build itu sedang berjalan; service yang berhasil dialihkan akan menggunakan .deploy/current/server.js dan WorkingDirectory .deploy/current.

## 2. Arahkan DNS domain ke VPS

Hasil pemeriksaan DNS pada 8 Desember 2026 sebelum perubahan:

- A ignidi.com = 2.57.91.91 (belum VPS Ignidi).
- CNAME www.ignidi.com = ignidi.com.
- Nameserver artemis.dns-parking.com dan hermes.dns-parking.com (DNS Hostinger).
- Tidak ditemukan record AAAA pada pemeriksaan tersebut.

Pada dashboard DNS yang mengelola domain, perbarui **A @** menjadi **43.157.207.203**. CNAME www yang sudah menunjuk ignidi.com cukup dipertahankan. TTL yang terbaca saat pemeriksaan 600 detik. Ini hanya perubahan tujuan web; tidak perlu reset nameserver atau mengubah MX/TXT email. Periksa record terbaru sebelum menyimpan jika domain telah diubah dari sesi lain.

Setelah DNS diperbarui, periksa dari VPS:

```bash
getent ahostsv4 ignidi.com
getent ahostsv4 www.ignidi.com
curl -I http://ignidi.com
```

Kedua nama harus mengarah ke 43.157.207.203. Resolver dapat masih menyimpan record lama selama propagasi; jangan menganggap domain aktif pada VPS hanya dari perubahan yang tersimpan di panel.

## 3. Pasang HTTPS setelah DNS benar

Sebagai ubuntu, setelah virtual host HTTP sehat dan kedua nama mengarah ke VPS:

```bash
set -e
sudo apt-get update
sudo apt-get install -y certbot python3-certbot-nginx
sudo ufw allow 443/tcp
sudo cp /etc/nginx/sites-available/ignidi.com /etc/nginx/sites-available/ignidi.com.before-https
sudo certbot --nginx -d ignidi.com -d www.ignidi.com --redirect
sudo nginx -t
sudo systemctl reload nginx
sudo certbot renew --dry-run
curl -I https://ignidi.com
curl -I https://www.ignidi.com
```

Certbot dijalankan interaktif agar pemilik mengisi email dan meninjau persetujuan layanan penerbit sertifikat sendiri. Plugin menambahkan TLS ke virtual host domain dan mengarahkan HTTP ke HTTPS. Jangan menjalankan langkah ini berulang pada konfigurasi HTTPS yang sudah valid. Jika provider memiliki firewall/security group tersendiri, port TCP 443 perlu diizinkan di sana juga. Jangan membuka port aplikasi 3000; upstream tetap localhost.

Pemeriksaan akhir: HTTPS dua nama valid, homepage memuat judul/layanan Ignidi, logo dan aset _next/static termuat, canonical mengarah ke https://ignidi.com, robots.txt merujuk sitemap.xml pada domain itu, dan sitemap hanya berisi halaman yang boleh diindeks. Showcase konsep lama tetap berlabel demo dan noindex. Tidak menyimpulkan sertifikat berhasil sebelum Certbot dan permintaan HTTPS benar-benar sukses.

## 4. Jadikan ignidi.com domain utama setelah HTTPS aktif

Redirect permanen dari www ke https://ignidi.com diatur pada next.config.ts berdasarkan Host, dengan status 308. Path dan query diteruskan ke domain utama. Halaman pada ignidi.com sendiri tidak diarahkan ulang. Metadata homepage (canonical, og:url, gambar Open Graph/Twitter), robots.txt dan sitemap.xml menggunakan domain utama tanpa www.

Sebagai ubuntu, tarik dan deploy aplikasi agar pengaturan ini benar-benar aktif:

```bash
cd /home/ubuntu/ignidi-web
git pull --ff-only origin main && bash ops/vps/update-web.sh
```

Script ini hanya memperbarui layanan aplikasi; tidak menjalankan ulang prepare-domain.sh atau Certbot. Virtual host HTTPS dan renewal Certbot yang sudah terpasang tetap digunakan. Nginx harus meneruskan Host asli seperti pada template domain. Dengan redirect HTTP dari Certbot, alurnya HTTP www -> HTTPS www (301), lalu HTTPS ignidi.com (308). Permintaan HTTPS www langsung menuju HTTPS ignidi.com dalam satu redirect. Tidak diperlukan perubahan DNS; www tetap CNAME ke ignidi.com agar handshake TLS dan redirect dapat dilayani.

Verifikasi sesudah deploy:

```bash
curl -I 'https://www.ignidi.com/?utm_source=domain-check'
curl -I 'https://www.ignidi.com/showcase/klinik-sehat-keluarga?ref=domain-check'
curl -I https://ignidi.com/
curl -s https://ignidi.com/robots.txt
curl -s https://ignidi.com/sitemap.xml
```

Harapan: www menghasilkan 308 dengan Location https://ignidi.com pada path/query yang sama, domain utama 200, robots/sitemap 200 dan hanya merujuk domain utama. Pastikan HTML publik juga memuat canonical/og:url https://ignidi.com serta URL gambar https://ignidi.com/ignidi-labs.jpeg. Jika checkout sudah terbaru tetapi canonical dan endpoint metadata belum muncul pada website, periksa hasil update-web.sh dan ExecStart/WorkingDirectory layanan yang sebenarnya; git pull saja tidak mengganti build yang sedang berjalan.

Rujukan resmi yang diperiksa:
- https://www.hostinger.com/support/4468886-how-to-manage-a-records-at-hostinger/
- https://www.hostinger.com/support/1583249-how-to-manage-dns-records-at-hostinger/
- https://ubuntu.com/os/docs/latest/how-to/security/certificates/obtain-tls-certificates/
- Panduan versi Next.js lokal: node_modules/next/dist/docs/01-app/02-guides/self-hosting.md dan API output/metadata.
