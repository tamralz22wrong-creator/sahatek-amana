const hospital = {
    name: 'صحتك أمانة',
    fullName: 'مستشفى صحتك أمانة',
    tagline: 'رعاية متكاملة على مدار الساعة',
    intro: 'عيادات تخصصية، واستقبال داخلي وأنف وأذن ٢٤ ساعة، ومعمل وأشعة يعملان طول اليوم.',
    hotline: '086 200 0000',
    whatsapp: '0100 000 0000',
    address: 'شارع كورنيش النيل، المنيا',
    note: 'كل الأرقام والأسماء والبيانات في هذا الديمو تجريبية.',
};

const depts = [
    { id: 'internal', name: 'باطنة عامة', kind: 'clinic', icon: '🩺', hours: 'السبت إلى الخميس، ٩ ص إلى ٩ م', room: 'دور أول، عيادة ١', desc: 'تشخيص ومتابعة الضغط والسكر وأمراض الجهاز الهضمي والتنفسي.' },
    { id: 'endo', name: 'غدد صماء وسكر', kind: 'clinic', icon: '💉', hours: 'الأحد والثلاثاء والخميس، ٤ م إلى ٩ م', room: 'دور أول، عيادة ٢', desc: 'متابعة السكر والغدة الدرقية وهشاشة العظام واضطرابات الهرمونات.' },
    { id: 'hema', name: 'أمراض الدم', kind: 'clinic', icon: '🩸', hours: 'الاثنين والأربعاء، ١٠ ص إلى ٢ م', room: 'دور أول، عيادة ٣', desc: 'الأنيميا واضطرابات التجلط ونقص الحديد ومتابعة التحاليل الدورية.' },
    { id: 'derma', name: 'جلدية', kind: 'clinic', icon: '🧴', hours: 'السبت والثلاثاء والخميس، ٥ م إلى ١٠ م', room: 'دور أرضي، عيادة ٤', desc: 'الأمراض الجلدية وحساسية الجلد والعلاج بالليزر والعناية بالشعر.' },
    { id: 'rheuma', name: 'روماتيزم ومناعة', kind: 'clinic', icon: '🦴', hours: 'الأحد والأربعاء، ١١ ص إلى ٣ م', room: 'دور أول، عيادة ٥', desc: 'الروماتويد والذئبة والنقرس وآلام المفاصل المزمنة.' },
    { id: 'vascular', name: 'أوعية دموية', kind: 'clinic', icon: '🫀', hours: 'الاثنين والخميس، ٢ م إلى ٦ م', room: 'دور أول، عيادة ٦', desc: 'الدوالي وضيق الشرايين والقدم السكري وتقييم الدورة الدموية.' },
    { id: 'surgery', name: 'جراحة عامة', kind: 'clinic', icon: '🔪', hours: 'السبت إلى الأربعاء، ١٠ ص إلى ٢ م', room: 'دور أول، عيادة ٧', desc: 'الفتق والمرارة والبواسير والجراحات الصغرى ومتابعة ما بعد الجراحة.' },
    { id: 'ortho', name: 'عظام ومفاصل', kind: 'clinic', icon: '🦵', hours: 'السبت والأحد والثلاثاء، ٦ م إلى ١٠ م', room: 'دور أرضي، عيادة ٨', desc: 'الكسور والغضاريف وآلام الظهر والركبة وتأهيل ما بعد الجبس.' },
    { id: 'rec-int', name: 'استقبال باطنة ٢٤ ساعة', kind: 'reception', icon: '🚑', hours: '٢٤ ساعة، طول الأسبوع', room: 'الدور الأرضي، استقبال الطوارئ', desc: 'طبيب مقيم وحجز ملاحظة للحالات الداخلية في أي وقت.' },
    { id: 'rec-ent', name: 'استقبال أنف وأذن ٢٤ ساعة', kind: 'reception', icon: '👂', hours: '٢٤ ساعة، طول الأسبوع', room: 'الدور الأرضي، استقبال الطوارئ', desc: 'حالات الأنف والأذن والحنجرة والجروح والالتهابات الحادة.' },
    { id: 'lab', name: 'معمل التحاليل', kind: 'lab', icon: '🧪', hours: '٢٤ ساعة، طول الأسبوع', room: 'الدور الأرضي، بجوار الاستقبال', desc: 'تحاليل دم وبول وهرمونات وسيولة، والنتيجة تظهر على النظام فورًا.' },
    { id: 'rad', name: 'الأشعة', kind: 'radiology', icon: '🩻', hours: '٢٤ ساعة، طول الأسبوع', room: 'الدور الأرضي، آخر الممر', desc: 'أشعة عادية وسونار وأشعة مقطعية، وتقرير الطبيب يرفق بالملف.' },
];

const doctors = [
    { id: 'd1', name: 'د. كريم الشاذلي', deptId: 'internal', title: 'استشاري باطنة', days: 'السبت، الاثنين، الأربعاء', fee: 300 },
    { id: 'd2', name: 'د. نهى عبد العال', deptId: 'endo', title: 'أستاذة غدد صماء', days: 'الأحد، الثلاثاء، الخميس', fee: 350 },
    { id: 'd3', name: 'د. مصطفى الديب', deptId: 'hema', title: 'استشاري أمراض دم', days: 'الاثنين، الأربعاء', fee: 300 },
    { id: 'd4', name: 'د. سلمى فهمي', deptId: 'derma', title: 'أخصائية جلدية', days: 'السبت، الثلاثاء، الخميس', fee: 250 },
    { id: 'd5', name: 'د. طارق النجار', deptId: 'rheuma', title: 'استشاري روماتيزم', days: 'الأحد، الأربعاء', fee: 320 },
    { id: 'd6', name: 'د. إيمان رشدي', deptId: 'vascular', title: 'استشارية أوعية دموية', days: 'الاثنين، الخميس', fee: 330 },
    { id: 'd7', name: 'د. عمرو حجازي', deptId: 'surgery', title: 'استشاري جراحة عامة', days: 'السبت، الأحد، الاثنين', fee: 350 },
    { id: 'd8', name: 'د. هشام البرعي', deptId: 'ortho', title: 'استشاري عظام', days: 'السبت، الأحد، الثلاثاء', fee: 300 },
    { id: 'd9', name: 'د. مروة صابر', deptId: 'rec-int', title: 'طبيبة مقيمة باطنة', days: 'وردية ٢٤ ساعة', fee: 150 },
    { id: 'd10', name: 'د. أحمد لطفي', deptId: 'rec-ent', title: 'طبيب مقيم أنف وأذن', days: 'وردية ٢٤ ساعة', fee: 150 },
];

const patients = [
    { id: 'p1', mrn: 'MR-1042', name: 'سامي عبد الرحيم', age: 54, gender: 'ذكر', phone: '0100 111 2231', blood: 'O+', note: 'ضغط مرتفع، على علاج يومي' },
    { id: 'p2', mrn: 'MR-1043', name: 'هدى محمود سالم', age: 41, gender: 'أنثى', phone: '0111 222 3342', blood: 'A+', note: 'سكر نوع ٢، متابعة كل شهر' },
    { id: 'p3', mrn: 'MR-1044', name: 'يوسف إبراهيم', age: 29, gender: 'ذكر', phone: '0122 333 4453', blood: 'B+', note: 'حساسية من البنسلين' },
    { id: 'p4', mrn: 'MR-1045', name: 'نجلاء فتحي', age: 63, gender: 'أنثى', phone: '0100 444 5564', blood: 'AB+', note: 'روماتويد، على علاج مناعي' },
    { id: 'p5', mrn: 'MR-1046', name: 'خالد مسعود', age: 37, gender: 'ذكر', phone: '0128 555 6675', blood: 'O-', note: 'فتق إربي، محول لجراحة' },
    { id: 'p6', mrn: 'MR-1047', name: 'آية شعبان', age: 24, gender: 'أنثى', phone: '0114 666 7786', blood: 'A-', note: 'أنيميا نقص حديد' },
    { id: 'p7', mrn: 'MR-1048', name: 'رمضان عبد الله', age: 68, gender: 'ذكر', phone: '0106 777 8897', blood: 'B-', note: 'قدم سكري، متابعة أوعية' },
    { id: 'p8', mrn: 'MR-1049', name: 'شيماء عادل', age: 33, gender: 'أنثى', phone: '0112 888 9908', blood: 'O+', note: 'التهاب جلد تماسي' },
    { id: 'p9', mrn: 'MR-1050', name: 'محمود حسب الله', age: 45, gender: 'ذكر', phone: '0127 999 1019', blood: 'A+', note: 'خشونة ركبة يمين' },
    { id: 'p10', mrn: 'MR-1051', name: 'فاطمة الزهراء', age: 51, gender: 'أنثى', phone: '0109 121 3141', blood: 'AB-', note: 'غدة درقية، متابعة هرمونات' },
    { id: 'p11', mrn: 'MR-1052', name: 'أيمن صديق', age: 19, gender: 'ذكر', phone: '0115 232 4252', blood: 'O+', note: 'التهاب لوزتين متكرر' },
    { id: 'p12', mrn: 'MR-1053', name: 'سعاد كامل', age: 72, gender: 'أنثى', phone: '0101 343 5363', blood: 'B+', note: 'قصور كلى خفيف، تجنب مضادات الالتهاب' },
];

const pad = (n) => String(n).padStart(2, '0');
const isoDate = (offset = 0) => {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const arDay = (iso) => {
    const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const [y, m, d] = iso.split('-').map(Number);
    return days[new Date(y, m - 1, d).getDay()];
};

const arDate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return `${d} ${['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][m - 1]} ${y}`;
};

const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '16:00', '16:30', '17:00', '17:30', '18:00', '19:00', '20:00'];

const seedAppts = [
    { id: 'a1', patientId: 'p1', doctorId: 'd1', date: isoDate(0), time: '09:00', status: 'منتظر', source: 'عيادة', complaint: 'متابعة ضغط' },
    { id: 'a2', patientId: 'p2', doctorId: 'd2', date: isoDate(0), time: '16:00', status: 'منتظر', source: 'عيادة', complaint: 'متابعة سكر' },
    { id: 'a3', patientId: 'p3', doctorId: 'd10', date: isoDate(0), time: '02:00', status: 'انتهى', source: 'استقبال ٢٤ ساعة', complaint: 'ألم أذن شديد' },
    { id: 'a4', patientId: 'p4', doctorId: 'd5', date: isoDate(0), time: '11:00', status: 'داخل الكشف', source: 'عيادة', complaint: 'تورم مفاصل اليد' },
    { id: 'a5', patientId: 'p6', doctorId: 'd3', date: isoDate(0), time: '10:00', status: 'منتظر', source: 'عيادة', complaint: 'دوخة وإجهاد' },
    { id: 'a6', patientId: 'p7', doctorId: 'd6', date: isoDate(1), time: '14:00', status: 'منتظر', source: 'عيادة', complaint: 'تنميل القدم' },
    { id: 'a7', patientId: 'p8', doctorId: 'd4', date: isoDate(1), time: '17:00', status: 'منتظر', source: 'عيادة', complaint: 'حكة جلدية' },
    { id: 'a8', patientId: 'p9', doctorId: 'd8', date: isoDate(1), time: '18:00', status: 'منتظر', source: 'عيادة', complaint: 'ألم ركبة' },
    { id: 'a9', patientId: 'p5', doctorId: 'd7', date: isoDate(2), time: '10:30', status: 'منتظر', source: 'عيادة', complaint: 'تقييم فتاق' },
    { id: 'a10', patientId: 'p10', doctorId: 'd2', date: isoDate(2), time: '16:30', status: 'منتظر', source: 'عيادة', complaint: 'متابعة غدة' },
    { id: 'a11', patientId: 'p12', doctorId: 'd9', date: isoDate(0), time: '23:00', status: 'انتهى', source: 'استقبال ٢٤ ساعة', complaint: 'ضيق نفس' },
    { id: 'a12', patientId: 'p11', doctorId: 'd10', date: isoDate(0), time: '20:00', status: 'منتظر', source: 'استقبال ٢٤ ساعة', complaint: 'التهاب لوزتين' },
];

const seedLabs = [
    { id: 'l1', patientId: 'p1', doctorId: 'd1', test: 'صورة دم كاملة CBC', date: isoDate(0), status: 'جاهز', result: 'طبيعي', price: 120 },
    { id: 'l2', patientId: 'p2', doctorId: 'd2', test: 'سكر صائم', date: isoDate(0), status: 'جاهز', result: '١٨٤ مجم/دل — مرتفع', price: 60 },
    { id: 'l3', patientId: 'p6', doctorId: 'd3', test: 'مخزون الحديد والفيريتين', date: isoDate(0), status: 'جاري', result: '', price: 260 },
    { id: 'l4', patientId: 'p10', doctorId: 'd2', test: 'هرمون الغدة TSH', date: isoDate(0), status: 'مطلوب', result: '', price: 180 },
    { id: 'l5', patientId: 'p12', doctorId: 'd9', test: 'وظائف كلى', date: isoDate(0), status: 'مطلوب', result: '', price: 150 },
    { id: 'l6', patientId: 'p4', doctorId: 'd5', test: 'عامل الروماتويد RF', date: isoDate(-1), status: 'جاهز', result: '٤٢ وحدة — إيجابي', price: 220 },
];

const seedRads = [
    { id: 'r1', patientId: 'p1', doctorId: 'd1', study: 'أشعة سينية على الصدر', date: isoDate(0), status: 'جاهز', report: 'لا توجد بؤر رئوية', price: 200 },
    { id: 'r2', patientId: 'p9', doctorId: 'd8', study: 'أشعة على الركبة اليمنى', date: isoDate(0), status: 'جاري', report: '', price: 220 },
    { id: 'r3', patientId: 'p7', doctorId: 'd6', study: 'دوبلر على شرايين القدم', date: isoDate(0), status: 'مطلوب', report: '', price: 450 },
    { id: 'r4', patientId: 'p12', doctorId: 'd9', study: 'سونار على البطن والحوض', date: isoDate(-1), status: 'جاهز', report: 'تكيس بسيط بالكلى اليسرى', price: 350 },
    { id: 'r5', patientId: 'p11', doctorId: 'd10', study: 'أشعة مقطعية على الجيوب الأنفية', date: isoDate(0), status: 'مطلوب', report: '', price: 700 },
];

const seedStaff = [
    { id: 's1', name: 'د. كريم الشاذلي', role: 'طبيب', unit: 'باطنة', phone: '0100 500 1001', shift: 'صباحي', salary: 42000, active: true },
    { id: 's2', name: 'د. نهى عبد العال', role: 'طبيب', unit: 'غدد صماء', phone: '0100 500 1002', shift: 'مسائي', salary: 46000, active: true },
    { id: 's3', name: 'د. مروة صابر', role: 'طبيب', unit: 'استقبال باطنة', phone: '0100 500 1003', shift: '٢٤ ساعة', salary: 30000, active: true },
    { id: 's4', name: 'أ. سهام راضي', role: 'تمريض', unit: 'استقبال الطوارئ', phone: '0100 500 1004', shift: 'ليلي', salary: 12000, active: true },
    { id: 's5', name: 'أ. محمد عبد الحكيم', role: 'تمريض', unit: 'العيادات', phone: '0100 500 1005', shift: 'صباحي', salary: 11000, active: true },
    { id: 's6', name: 'أ. دعاء سليمان', role: 'تمريض', unit: 'الملاحظة', phone: '0100 500 1006', shift: 'مسائي', salary: 11500, active: true },
    { id: 's7', name: 'أ. هاني جابر', role: 'إداري', unit: 'الاستقبال والحجز', phone: '0100 500 1007', shift: 'صباحي', salary: 9500, active: true },
    { id: 's8', name: 'أ. نورا عبد المنعم', role: 'إداري', unit: 'الحسابات', phone: '0100 500 1008', shift: 'صباحي', salary: 10500, active: true },
    { id: 's9', name: 'أ. طلعت فؤاد', role: 'فني معمل', unit: 'المعمل', phone: '0100 500 1009', shift: '٢٤ ساعة', salary: 13000, active: true },
    { id: 's10', name: 'أ. ريهام أنور', role: 'فني أشعة', unit: 'الأشعة', phone: '0100 500 1010', shift: 'ليلي', salary: 14000, active: true },
    { id: 's11', name: 'أ. عبد الله شاكر', role: 'إداري', unit: 'المدير الطبي', phone: '0100 500 1011', shift: 'صباحي', salary: 25000, active: true },
    { id: 's12', name: 'أ. سناء مصطفى', role: 'تمريض', unit: 'المعمل', phone: '0100 500 1012', shift: 'صباحي', salary: 10000, active: false },
];

const seedInvoices = [
    { id: 'inv1', patientId: 'p1', date: isoDate(0), items: [{ label: 'كشف باطنة', amount: 300 }, { label: 'صورة دم كاملة', amount: 120 }], paid: true },
    { id: 'inv2', patientId: 'p2', date: isoDate(0), items: [{ label: 'كشف غدد صماء', amount: 350 }, { label: 'سكر صائم', amount: 60 }], paid: false },
    { id: 'inv3', patientId: 'p6', date: isoDate(0), items: [{ label: 'كشف أمراض دم', amount: 300 }, { label: 'مخزون الحديد', amount: 260 }], paid: false },
    { id: 'inv4', patientId: 'p9', date: isoDate(0), items: [{ label: 'كشف عظام', amount: 300 }, { label: 'أشعة ركبة', amount: 220 }], paid: false },
    { id: 'inv5', patientId: 'p12', date: isoDate(-1), items: [{ label: 'استقبال ٢٤ ساعة', amount: 150 }, { label: 'سونار بطن', amount: 350 }, { label: 'وظائف كلى', amount: 150 }], paid: true },
    { id: 'inv6', patientId: 'p4', date: isoDate(-1), items: [{ label: 'كشف روماتيزم', amount: 320 }, { label: 'عامل الروماتويد', amount: 220 }], paid: true },
    { id: 'inv7', patientId: 'p11', date: isoDate(0), items: [{ label: 'استقبال أنف وأذن', amount: 150 }, { label: 'أشعة مقطعية جيوب', amount: 700 }], paid: false },
];



const roleLabel = { admin: 'مدير النظام', reception: 'استقبال', doctor: 'طبيب', lab: 'معمل', radiology: 'أشعة', nursing: 'تمريض' };
const roleSummary = {
    admin: 'كل الشاشات وكل الإجراءات: الموظفين، التحصيل، اعتماد النتائج، وإرجاع بيانات الديمو.',
    reception: 'الاستقبال والحجز: تسجيل وصول، حجز وإلغاء مواعيد، فتح ملفات مرضى، وتحصيل الفواتير. مش بيشوف المعمل والأشعة ولا الموظفين.',
    doctor: 'طابوره هو بس: بدء الكشف وإنهاؤه، طلب تحاليل وأشعة، وقراءة النتائج. مش بيحصّل فلوس ولا بيحجز لغيره.',
    lab: 'المعمل بس: بدء السحب، إدخال النتيجة، واعتمادها. بيشوف ملفات المرضى للقراءة، ومش بيشوف أشعة ولا مواعيد ولا فواتير.',
    radiology: 'الأشعة بس: بدء التصوير، كتابة التقرير، واعتماده. بيشوف ملفات المرضى للقراءة، ومش بيشوف معمل ولا مواعيد ولا فواتير.',
    nursing: 'الاستقبال والطابور: تسجيل وصول المرضى ومتابعة حالة الطابور وملفات المرضى للقراءة. مش بيحجز ولا بيحصّل ولا بيعدّل نتايج.',
};
const matrix = {
    admin: ['screen.dashboard','screen.reception','screen.appointments','screen.patients','screen.diagnostics','screen.staff','screen.billing','appt.create','appt.start','appt.finish','appt.cancel','reception.checkin','patient.create','diag.lab.view','lab.order','lab.start','lab.result','diag.rad.view','rad.order','rad.start','rad.result','invoice.collect','staff.toggle','demo.reset'],
    reception: ['screen.dashboard','screen.reception','screen.appointments','screen.patients','screen.billing','appt.create','appt.cancel','reception.checkin','patient.create','invoice.collect'],
    doctor: ['screen.dashboard','screen.appointments','screen.patients','screen.diagnostics','appt.start','appt.finish','patient.create','diag.lab.view','diag.rad.view','lab.order','rad.order'],
    lab: ['screen.dashboard','screen.patients','screen.diagnostics','diag.lab.view','lab.start','lab.result'],
    radiology: ['screen.dashboard','screen.patients','screen.diagnostics','diag.rad.view','rad.start','rad.result'],
    nursing: ['screen.dashboard','screen.reception','screen.appointments','screen.patients','reception.checkin'],
};
function allowed(role, cap) { return matrix[role].indexOf(cap) !== -1; }
const accounts = [
    { id: 'u1', role: 'admin', name: 'أ. عبد الله شاكر — المدير الطبي', username: 'admin', pin: '1234' },
    { id: 'u2', role: 'reception', name: 'أ. هاني جابر — الاستقبال', username: 'reception', pin: '1111' },
    { id: 'u3', role: 'doctor', name: 'د. كريم الشاذلي — باطنة', username: 'doctor', pin: '2222', doctorId: 'd1' },
    { id: 'u4', role: 'lab', name: 'أ. طلعت فؤاد — المعمل', username: 'lab', pin: '3333' },
    { id: 'u5', role: 'radiology', name: 'أ. ريهام أنور — الأشعة', username: 'rad', pin: '4444' },
    { id: 'u6', role: 'nursing', name: 'أ. سهام راضي — التمريض', username: 'nurse', pin: '5555' },
];
const money = (n) => n.toLocaleString('en-US') + ' ج.م';
const labTests = ['صورة دم كاملة CBC', 'سكر صائم', 'وظائف كبد', 'وظائف كلى', 'هرمون الغدة TSH', 'عامل الروماتويد RF'];
const radStudies = ['أشعة سينية على الصدر', 'سونار على البطن والحوض', 'أشعة مقطعية', 'دوبلر على الأوعية', 'أشعة على المفاصل'];

window.HMS = { hospital, depts, doctors, patients, slots, isoDate, arDay, arDate, seedAppts, seedLabs, seedRads, seedStaff, seedInvoices, roleLabel, roleSummary, matrix, allowed, accounts, money, labTests, radStudies };
