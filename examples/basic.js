import {
  totalPrice,
  installments,
  maintenance,
  formatEGP,
} from '../src/index.js';

// مثال عام: شقة 120 متر، سعر المتر 30,000 جنيه
const total = totalPrice({ area: 120, pricePerMeter: 30000 });
console.log('إجمالي الوحدة:', formatEGP(total));

const plan = installments({
  total,
  downPercent: 10,
  years: 8,
  frequency: 'quarterly',
});
console.log('المقدم 10%:', formatEGP(plan.downPayment));
console.log(
  `القسط الربع سنوي (${plan.count} قسط):`,
  formatEGP(plan.installment),
);
console.log('وديعة الصيانة 8%:', formatEGP(maintenance({ total, percent: 8 })));
