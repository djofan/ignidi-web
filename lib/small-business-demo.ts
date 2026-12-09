export const exampleMenus = ['Paket nasi rumahan', 'Kue rumahan'] as const;
export type ExampleMenu = typeof exampleMenus[number];
export type SmallBusinessInput = { label: string; menu: string; quantity: string };
export const initialSmallBusinessInput: SmallBusinessInput = { label: 'Pesanan contoh', menu: exampleMenus[0], quantity: '2' };
type SimulationResult =
  | { ok: false; error: string }
  | { ok: true; row: { label: string; menu: ExampleMenu; quantity: number }; calendar: { day: string; idea: string }[] };

/** Pure local simulation. No storage, network, real order, or publishing action. */
export function simulateSmallBusiness(input: SmallBusinessInput): SimulationResult {
  const label = input.label.trim();
  if (!label || label.length > 60) return { ok: false, error: 'Isi label pesanan contoh, maksimal 60 karakter.' };
  if (!exampleMenus.some(menu => menu === input.menu)) return { ok: false, error: 'Pilih salah satu menu contoh yang tersedia.' };
  if (!/^\d+$/.test(input.quantity) || Number(input.quantity) < 1 || Number(input.quantity) > 50) {
    return { ok: false, error: 'Jumlah porsi contoh harus bilangan bulat antara 1 dan 50.' };
  }
  const menu = input.menu as ExampleMenu;
  return {
    ok: true,
    row: { label, menu, quantity: Number(input.quantity) },
    calendar: [
      { day: 'Senin', idea: `Perkenalan ${menu.toLowerCase()} dan cara memesannya.` },
      { day: 'Rabu', idea: `Cerita proses menyiapkan ${menu.toLowerCase()}.` },
      { day: 'Jumat', idea: `Pengingat pemesanan ${menu.toLowerCase()} dengan ajakan membuka landing page.` },
    ],
  };
}
