# خريطة شاشات التطبيق - Smart-QC

## 1. الشاشة الرئيسية (Dashboard / Home)
- عرض ملخص سريع لليوم أو الوردية الحالية (نسبة المطابقة، الرفض، الهالك)
- أزرار سريعة لبدء فحص جديد، تسجيل عيب، أو فتح التقارير

## 2. شاشة فحص المنتج النهائي (Final Inspection)
- اختيار التاريخ، خط الإنتاج، الوردية، ونوع المنتج
- إدخال الكمية المفحوصة، المقبولة، والمرفوضة
- عرض الحسابات التلقائية فوراً

## 3. شاشة تسجيل العيوب (Defects Entry)
- تسجيل عيوب الفرز وعيوب خط الإنتاج
- تحديد نوع العيب، عدد القطع، وهل هو هالك أم قابل للمعالجة

## 4. شاشة السجل (Inspection History / Logs)
- استعراض الفحوصات السابقة والبحث أو التصفية حسب التاريخ أو الخط أو الوردية
- فتح تفاصيل أي عملية فحص سابقة

## 5. شاشة التقارير (Reports)
- تقارير يومية وشهرية ملخصة للكميات والنسب والهالك

## 6. شاشة تحليل البيانات (Data Analysis)
- ترتيب أكثر العيوب تكراراً من الأعلى للأقل
- مقارنة أداء الورديات وخطوط الإنتاج
## جداول نموذج عدم المطابقة (NCR)

### 1. جدول تقارير عدم المطابقة (`ncr_reports`)
| الحقل | النوع | الوصف |
| :--- | :--- | :--- |
| `id` | INTEGER (PK) | المعرّف الداخلي للسجل |
| `ncr_number` | TEXT (UNIQUE) | رقم الحالة التلقائي (مثال: `1/11/09/2026`) |
| `inspection_id` | INTEGER (FK, NULL) | ربط اختياري بعملية الفحص في جدول `inspections` |
| `shift_id` | INTEGER | الوردية (1: صباحية، 2: مسائية، 3: ليلية) |
| `department` | TEXT | الجهة / القسم المكتشف فيه الحالة |
| `case_type` | TEXT | نوع الحالة (`CURRENT`: حالية، `POTENTIAL`: متوقعة) |
| `case_source` | TEXT | مصدر الحالة (`INCOMING`, `CUSTOMER_COMPLAINT`, `INTERNAL_AUDIT`, `EXTERNAL_AUDIT`, `COLLEAGUE_NOTE`, `DURING_WORK`, `DATA_ANALYSIS`, `OTHER`) |
| `other_source_text` | TEXT | وصف المصدر في حال اختيار `OTHER` |
| `receipt_permit_no` | TEXT | رقم إذن الاستلام (خاص بالواردات) |
| `supplier_name` | TEXT | اسم المورد (خاص بالواردات) |
| `part_name` | TEXT | اسم الجزء (خاص بالواردات) |
| `part_code` | TEXT | كود الجزء (خاص بالواردات) |
| `supplied_qty` | INTEGER | كمية التوريد (خاص بالواردات) |
| `what_desc` | TEXT | ماذا (وصف المشكلة) |
| `where_desc` | TEXT | أين (مكان الاكتشاف) |
| `when_datetime` | TEXT | متى (تاريخ ووقت الاكتشاف) |
| `who_desc` | TEXT | مَن |
| `how_many_qty` | INTEGER | كم (عدد القطع المعيبة) |
| `how_often` | TEXT | كم مرة (التكرار) |
| `containment_action` | TEXT | الإجراءات المؤقتة لاحتواء المشكلة |
| `why_1` .. `why_5` | TEXT | إجابات تحليل الـ 5 لماذا (5 حقول نصية) |
| `root_cause_summary` | TEXT | ملخص السبب الجذري النهائي |
| `corrective_what` | TEXT | الإجراء التصحيحي الدائم (ماذا) |
| `corrective_who` | TEXT | المسؤول عن الإجراء التصحيحي (مَن) |
| `corrective_when` | TEXT | تاريخ الإجراء التصحيحي (متى) |
| `executor_name` | TEXT | اسم المسؤول عن التنفيذ |
| `executor_title` | TEXT | وظيفة المسؤول عن التنفيذ |
| `executor_sign` | TEXT | مسار/بيانات توقيع المسؤول عن التنفيذ |
| `executor_date` | TEXT | تاريخ التنفيذ |
| `execution_status` | TEXT | حالة التنفيذ (`EFFECTIVE`, `POSTPONED`, `NOT_EFFECTIVE`) |
| `postponed_date` | TEXT | تاريخ التأجيل (في حال اختيار `POSTPONED`) |
| `closer_name` | TEXT | اسم المسؤول عن إغلاق الحالة |
| `closer_title` | TEXT | وظيفة المسؤول عن الإغلاق |
| `closer_sign` | TEXT | توقيع المسؤول عن الإغلاق |
| `closer_date` | TEXT | تاريخ الإغلاق |
| `preventive_action` | TEXT | الإجراء الوقائي |
| `lessons_learned` | TEXT | تقدير جهود الفريق والدروس المستفادة |
| `qa_rep_name` | TEXT | اسم ممثل الجودة |
| `qa_rep_title` | TEXT | وظيفة ممثل الجودة |
| `qa_rep_sign` | TEXT | توقيع ممثل الجودة |
| `qa_rep_date` | TEXT | تاريخ اعتماد الجودة |
| `status` | TEXT | الحالة العامة للتقرير (`OPEN`, `IN_PROGRESS`, `CLOSED`) |

### 2. جدول فريق حل المشكلة (`ncr_team_members`)
| الحقل | النوع | الوصف |
| :--- | :--- | :--- |
| `id` | INTEGER (PK) | المعرّف |
| `ncr_id` | INTEGER (FK) | يرتبط بـ `ncr_reports.id` |
| `member_name` | TEXT | اسم عضو الفريق |
| `department` | TEXT | الإدارة / القسم |
| `signature` | TEXT | التوقيع الإلكتروني |
