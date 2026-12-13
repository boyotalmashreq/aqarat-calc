import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  totalPrice,
  pricePerMeter,
  downPayment,
  maintenance,
  installments,
  installmentSchedule,
  paidWithinYears,
  formatEGP,
  parseEGP,
} from '../src/index.js';

test('totalPrice: area × price per meter', () => {
  assert.equal(totalPrice({ area: 120, pricePerMeter: 30000 }), 3_600_000);
});

test('pricePerMeter: total ÷ area', () => {
  assert.equal(pricePerMeter({ total: 3_600_000, area: 120 }), 30_000);
});

test('downPayment and maintenance percentages', () => {
  assert.equal(downPayment({ total: 4_000_000, percent: 10 }), 400_000);
  assert.equal(maintenance({ total: 4_000_000, percent: 8 }), 320_000);
  assert.equal(downPayment({ total: 4_000_000, percent: 0 }), 0);
});

test('monthly installments, interest-free', () => {
  const plan = installments({ total: 2_400_000, downPercent: 20, years: 10 });
  assert.equal(plan.downPayment, 480_000);
  assert.equal(plan.remaining, 1_920_000);
  assert.equal(plan.count, 120);
  assert.equal(plan.installment, 16_000);
  assert.equal(plan.totalPaid, 2_400_000);
});

test('quarterly installments', () => {
  const plan = installments({
    total: 4_000_000,
    downPercent: 10,
    years: 8,
    frequency: 'quarterly',
  });
  assert.equal(plan.count, 32);
  assert.equal(plan.installment, 112_500);
});

test('schedule sums exactly to the remaining amount', () => {
  const schedule = installmentSchedule({
    total: 1_000_001,
    downPercent: 10,
    years: 7,
    frequency: 'quarterly',
    startDate: '2027-01-15',
  });
  assert.equal(schedule.length, 28);
  const sum = schedule.reduce((acc, row) => acc + row.amount, 0);
  assert.equal(sum, Math.round(1_000_001 * 0.9));
  assert.equal(schedule[0].dueDate, '2027-01-15');
  assert.equal(schedule[1].dueDate, '2027-04-15');
});

test('paidWithinYears includes the down payment', () => {
  // 20% down + 12 years: after 3 years, 20% + 25% of the remaining 80% = 40%
  assert.equal(
    paidWithinYears({ total: 1_000_000, downPercent: 20, years: 12, withinYears: 3 }),
    400_000,
  );
});

test('formatEGP western and Arabic-Indic digits', () => {
  assert.equal(formatEGP(419187), '419,187 جنيه');
  assert.equal(formatEGP(419187, { arabicDigits: true }), '٤١٩٬١٨٧ جنيه');
  assert.equal(formatEGP(1000, { suffix: '' }), '1,000');
});

test('parseEGP round-trips formatted amounts', () => {
  assert.equal(parseEGP('٤١٩٬١٨٧ جنيه'), 419187);
  assert.equal(parseEGP('4,191,870'), 4_191_870);
  assert.equal(parseEGP(formatEGP(2_500_000)), 2_500_000);
});

test('invalid input throws', () => {
  assert.throws(() => totalPrice({ area: -1, pricePerMeter: 10 }), TypeError);
  assert.throws(() => installments({ total: 100, years: 0 }), TypeError);
  assert.throws(
    () => installments({ total: 100, years: 1, frequency: 'weekly' }),
    TypeError,
  );
  assert.throws(() => parseEGP('لا يوجد رقم'), TypeError);
});
