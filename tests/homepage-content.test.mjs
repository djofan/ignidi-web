import test from 'node:test';
import assert from 'node:assert/strict';
import { caseStudies, publishableCaseStudies } from '../lib/case-studies.ts';
import { simulateSmallBusiness, initialSmallBusinessInput } from '../lib/small-business-demo.ts';
import { publicPackagePrice, servicePackages } from '../lib/service-packages.ts';

test('case-study drafts stay private even when the publication flag is enabled', () => {
  assert.deepEqual(publishableCaseStudies(), []);
  assert.deepEqual(publishableCaseStudies(caseStudies, true), []);
  assert.deepEqual(publishableCaseStudies(caseStudies.map(study => ({ ...study, approved: true })), true), []);
});
test('publication requires complete approved case-study content as well as the flag', () => {
  const complete = { ...caseStudies[0], problem: 'Kondisi yang dikonfirmasi.', work: 'Lingkup yang dikonfirmasi.', result: 'Perbandingan yang disetujui.', evidence: 'Sumber dan izin yang dikonfirmasi.', approved: true };
  assert.equal(publishableCaseStudies([complete], true).length, 1);
  assert.equal(publishableCaseStudies([complete], false).length, 0);
  assert.equal(publishableCaseStudies([{ ...complete, evidence: ' ' }], true).length, 0);
});
test('local business simulation carries chosen menu and quantity into the recap and content ideas', () => {
  const input = { label: '  Contoh kue  ', menu: 'Kue rumahan', quantity: '5' };
  const result = simulateSmallBusiness(input);
  assert.equal(result.ok, true);
  assert.deepEqual(result.row, { label: 'Contoh kue', menu: 'Kue rumahan', quantity: 5 });
  assert.ok(result.calendar.every(item => item.idea.includes('kue rumahan')));
  assert.equal(input.label, '  Contoh kue  ');
});
test('simulation rejects invalid menus, empty labels, and fractional or out-of-range portions', () => {
  for (const quantity of ['', '0', '-1', '51', '1.5', '1e2', 'Infinity']) {
    assert.equal(simulateSmallBusiness({ ...initialSmallBusinessInput, quantity }).ok, false);
  }
  assert.equal(simulateSmallBusiness({ ...initialSmallBusinessInput, menu: 'unknown' }).ok, false);
  assert.equal(simulateSmallBusiness({ ...initialSmallBusinessInput, label: ' ' }).ok, false);
  assert.equal(simulateSmallBusiness({ ...initialSmallBusinessInput, label: 'a'.repeat(61) }).ok, false);
  assert.equal(simulateSmallBusiness({ ...initialSmallBusinessInput, quantity: '50' }).ok, true);
});
test('unfilled package prices are never displayed as raw placeholders', () => {
  for (const plan of servicePackages) assert.equal(publicPackagePrice(plan.price), 'Hubungi untuk estimasi');
  assert.equal(publicPackagePrice(' '), 'Hubungi untuk estimasi');
  assert.equal(publicPackagePrice('Teks [ISI: harga]'), 'Hubungi untuk estimasi');
});
