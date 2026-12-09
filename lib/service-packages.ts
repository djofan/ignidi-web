export const servicePackages = [
  {
    id: 'starter', name: 'Starter', model: 'Sekali bayar · satu layanan',
    audience: 'Untuk bisnis yang ingin mulai dari satu kebutuhan digital yang jelas.',
    includes: ['Satu layanan, misalnya landing page untuk mengenalkan bisnis.', 'Struktur informasi dan tampilan yang responsif.', 'Review serta panduan penggunaan sesuai lingkup yang disepakati.'],
    price: '[ISI: mulai dari Rp... untuk Starter]',
  },
  {
    id: 'growth', name: 'Growth', model: 'Sekali bayar · layanan terpadu',
    audience: 'Untuk bisnis yang ingin website terhubung dengan pencatatan atau aktivitas kontennya.',
    includes: ['Website sesuai prioritas bisnis.', 'Pilihan website + otomasi dasar atau website + sosial media.', 'Pengujian alur atau review materi konten sesuai pilihan layanan.'],
    price: '[ISI: mulai dari Rp... untuk Growth]',
  },
  {
    id: 'retainer', name: 'Retainer bulanan', model: 'Bulanan · pengelolaan berkelanjutan',
    audience: 'Untuk bisnis yang membutuhkan pendampingan setelah website dan alurnya berjalan.',
    includes: ['Perencanaan dan pengelolaan konten dengan review sebelum publikasi.', 'Perawatan website dan perbaikan alur sesuai prioritas.', 'Evaluasi berkala dengan kapasitas kerja yang disepakati bersama.'],
    price: '[ISI: mulai dari Rp... per bulan untuk Retainer]',
  },
];

export function publicPackagePrice(price: string) {
  return price.trim() && !/\[ISI:/i.test(price) ? price.trim() : 'Hubungi untuk estimasi';
}
