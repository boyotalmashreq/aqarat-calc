# aqarat-calc — حسابات العقارات المصرية

مكتبة JavaScript خفيفة من غير أي اعتماديات لحسابات العقارات في السوق المصري:
المقدم، القسط الشهري والربع سنوي، وديعة الصيانة، سعر المتر، جداول الأقساط
بتواريخ الاستحقاق، وتنسيق وقراءة الأرقام العربية.

A zero-dependency JavaScript library for Egyptian real-estate installment
math: down payments, monthly/quarterly installments, maintenance deposits,
price-per-meter, dated installment schedules, and Arabic number
formatting/parsing.

## ليه؟ / Why

كل موقع عقارات مصري وكل أداة مبيعات بيعيدوا كتابة نفس الحسبة: مقدم كام في
المية، الباقي على كام سنة، قسط شهري ولا ربع سنوي، صيانة كام. المكتبة دي
بتجمع الحسبة دي في مكان واحد مختبر، بدل نسخها في كل مشروع.

Every Egyptian property site and sales tool re-implements the same math.
This library puts it in one tested place.

## الاستخدام / Usage

```js
import { totalPrice, installments, maintenance, formatEGP } from 'aqarat-calc';

const total = totalPrice({ area: 120, pricePerMeter: 30000 }); // 3,600,000

const plan = installments({ total, downPercent: 10, years: 8, frequency: 'quarterly' });
// plan.downPayment = 360,000
// plan.installment = 101,250  (32 quarterly installments)

formatEGP(plan.installment);                    // "101,250 جنيه"
formatEGP(plan.installment, { arabicDigits: true }); // "١٠١٬٢٥٠ جنيه"
maintenance({ total, percent: 8 });             // 288,000
```

### الدوال / API

| Function | الوصف |
|---|---|
| `totalPrice({ area, pricePerMeter })` | إجمالي سعر الوحدة |
| `pricePerMeter({ total, area })` | سعر المتر |
| `downPayment({ total, percent })` | قيمة المقدم |
| `maintenance({ total, percent })` | وديعة الصيانة |
| `installments({ total, downPercent, years, frequency })` | القسط الشهري/الربع سنوي |
| `installmentSchedule({ ..., startDate })` | جدول أقساط بتواريخ، مجموعه مضبوط بالجنيه |
| `paidWithinYears({ total, downPercent, years, withinYears })` | المدفوع في أول كام سنة |
| `formatEGP(amount, { arabicDigits, suffix })` | تنسيق مبلغ |
| `parseEGP(text)` | قراءة مبلغ مكتوب بأرقام عربية أو غربية |

النتائج بتتقرب لأقرب جنيه افتراضيًا زي ما المطورين بيعلنوا الأقساط،
وممكن تمرر `{ round: false }` للقيم الخام.

## الاختبارات / Tests

```bash
npm test
npm run example
```

## المساهمة / Contributing

شوف [CONTRIBUTING.md](CONTRIBUTING.md).

## الرخصة / License

MIT — شوف [LICENSE](LICENSE).
