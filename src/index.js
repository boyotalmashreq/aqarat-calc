/**
 * aqarat-calc — حسابات العقارات المصرية
 * Egyptian real-estate installment calculations.
 *
 * Zero-dependency ES module. All money values are plain numbers in EGP.
 * Rounding: results are rounded to whole pounds by default, matching how
 * Egyptian developers quote installments; pass { round: false } for raw values.
 */

function assertPositive(name, value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${name} must be a non-negative finite number`);
  }
}

function maybeRound(value, round) {
  return round ? Math.round(value) : value;
}

/**
 * Total unit price from area and price per square meter.
 * سعر الوحدة الإجمالي من المساحة وسعر المتر.
 */
export function totalPrice({ area, pricePerMeter }, { round = true } = {}) {
  assertPositive('area', area);
  assertPositive('pricePerMeter', pricePerMeter);
  return maybeRound(area * pricePerMeter, round);
}

/**
 * Price per meter from total price and area.
 * سعر المتر من الإجمالي والمساحة.
 */
export function pricePerMeter({ total, area }, { round = true } = {}) {
  assertPositive('total', total);
  if (!(area > 0)) throw new TypeError('area must be greater than zero');
  return maybeRound(total / area, round);
}

/**
 * Down payment amount from a percentage of the total.
 * قيمة المقدم من نسبته من الإجمالي.
 */
export function downPayment({ total, percent }, { round = true } = {}) {
  assertPositive('total', total);
  assertPositive('percent', percent);
  if (percent > 100) throw new TypeError('percent must be between 0 and 100');
  return maybeRound((total * percent) / 100, round);
}

/**
 * Maintenance deposit (وديعة الصيانة), usually a percentage of the total,
 * paid on delivery.
 */
export function maintenance({ total, percent }, { round = true } = {}) {
  return downPayment({ total, percent }, { round });
}

/**
 * Equal installments over a number of years.
 * أقساط متساوية على عدد سنين، شهري أو ربع سنوي.
 *
 * @returns {{ remaining: number, installment: number, count: number,
 *             frequency: 'monthly'|'quarterly', totalPaid: number }}
 *   totalPaid = down payment + all installments (equals total when
 *   interest-free; the last installment absorbs rounding differences
 *   in installmentSchedule()).
 */
export function installments(
  { total, downPercent = 0, years, frequency = 'monthly' },
  { round = true } = {},
) {
  assertPositive('total', total);
  if (!(years > 0)) throw new TypeError('years must be greater than zero');
  if (frequency !== 'monthly' && frequency !== 'quarterly') {
    throw new TypeError("frequency must be 'monthly' or 'quarterly'");
  }
  const down = downPayment({ total, percent: downPercent }, { round: false });
  const remaining = total - down;
  const count = Math.round(years * (frequency === 'monthly' ? 12 : 4));
  const installment = remaining / count;
  return {
    downPayment: maybeRound(down, round),
    remaining: maybeRound(remaining, round),
    installment: maybeRound(installment, round),
    count,
    frequency,
    totalPaid: maybeRound(down + installment * count, round),
  };
}

/**
 * Full installment schedule with due dates. The final installment absorbs
 * any rounding remainder so the schedule sums exactly to the remaining
 * amount. جدول أقساط كامل بتواريخ الاستحقاق.
 *
 * @param {object} opts
 * @param {number} opts.total
 * @param {number} [opts.downPercent]
 * @param {number} opts.years
 * @param {'monthly'|'quarterly'} [opts.frequency]
 * @param {Date|string} [opts.startDate] first installment date (default: today)
 * @returns {Array<{ n: number, dueDate: string, amount: number }>}
 */
export function installmentSchedule({
  total,
  downPercent = 0,
  years,
  frequency = 'monthly',
  startDate = new Date(),
}) {
  const { remaining, count } = installments(
    { total, downPercent, years, frequency },
    { round: false },
  );
  const stepMonths = frequency === 'monthly' ? 1 : 3;
  const base = Math.floor(remaining / count);
  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) throw new TypeError('startDate is invalid');

  const schedule = [];
  let allocated = 0;
  for (let i = 0; i < count; i++) {
    const amount = i === count - 1 ? Math.round(remaining - allocated) : base;
    allocated += amount;
    const due = new Date(start);
    due.setMonth(due.getMonth() + i * stepMonths);
    schedule.push({ n: i + 1, dueDate: due.toISOString().slice(0, 10), amount });
  }
  return schedule;
}

/**
 * How much of the total is paid within the first N years (down payment
 * included) — useful for comparing plans. كام اتدفع في أول كام سنة.
 */
export function paidWithinYears({ total, downPercent = 0, years, withinYears }) {
  const plan = installments({ total, downPercent, years }, { round: false });
  const months = Math.min(withinYears * 12, plan.count);
  return Math.round(plan.downPayment + plan.installment * months);
}

/**
 * Format an amount the Egyptian way: thousands separators, optional
 * Arabic-Indic digits and currency suffix.
 * تنسيق مبلغ: 419187 -> "419,187 جنيه" or "٤١٩٬١٨٧ جنيه".
 */
export function formatEGP(amount, { arabicDigits = false, suffix = 'جنيه' } = {}) {
  assertPositive('amount', amount);
  const grouped = Math.round(amount).toLocaleString('en-US');
  const digits = arabicDigits
    ? grouped.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/,/g, '٬')
    : grouped;
  return suffix ? `${digits} ${suffix}` : digits;
}

/**
 * Parse a user-typed amount that may contain Arabic-Indic digits,
 * thousands separators, or a currency word. تحويل نص مبلغ لرقم.
 * "٤١٩٬١٨٧ جنيه" -> 419187 ; "4,191,870" -> 4191870
 */
export function parseEGP(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  const western = text
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[^0-9.]/g, '');
  const value = Number(western);
  if (!western || Number.isNaN(value)) throw new TypeError(`cannot parse amount: ${text}`);
  return value;
}
