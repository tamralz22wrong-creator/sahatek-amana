/* صحتك أمانة — بيانات الديمو الأساسية (تُبنى عند أول تشغيل) */
(function () {
  const H = (window.HMS = window.HMS || {});

  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  function dayShift(days) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return iso(d);
  }
  function stamp(dayOffset, hour, minute) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour || 9, minute || 0, 0, 0);
    return d.toISOString();
  }

  const clinics = [
    { id: 'internal', name: 'باطنة عامة', fee: 300, note: 'تشخيص ومتابعة الأمراض الباطنية' },
    { id: 'endo', name: 'غدد صماء وسكر', fee: 350, note: 'متابعة السكر والغدة الدرقية' },
    { id: 'hema', name: 'أمراض الدم', fee: 400, note: 'الأنيميا واضطرابات الدم' },
    { id: 'derma', name: 'جلدية', fee: 250, note: 'أمراض الجلد والشعر' },
    { id: 'rheuma', name: 'روماتيزم ومناعة', fee: 350, note: 'الروماتيزم وأمراض المناعة' },
    { id: 'vascular', name: 'أوعية دموية', fee: 400, note: 'الدوالي وأمراض الشرايين' },
    { id: 'surgery', name: 'جراحة عامة', fee: 450, note: 'الجراحات العامة والمناظير' },
    { id: 'ortho', name: 'عظام ومفاصل', fee: 350, note: 'الكسور وآلام المفاصل' }
  ];

  const services = [
    { id: 'svc-rec-internal', name: 'استقبال باطنة ٢٤ ساعة', kind: 'reception', open24: true, note: 'طبيب مقيم وحجز ملاحظة داخلية في أي وقت' },
    { id: 'svc-rec-ent', name: 'استقبال أنف وأذن ٢٤ ساعة', kind: 'reception', open24: true, note: 'حالات الألف والأذن والحنجرة والالتهابات الحادة' },
    { id: 'svc-lab', name: 'معمل التحاليل', kind: 'lab', open24: true, note: 'تحاليل دم وبول وهرمونات، النتيجة تظهر على النظام فورًا' },
    { id: 'svc-rad', name: 'الأشعة', kind: 'radiology', open24: true, note: 'أشعة عادية وسونار ومقطعية، تقرير الأشعة يرفق بالملف' }
  ];

  const doctors = [
    { id: 'd1', name: 'د. كريم الشاذلي', clinicId: 'internal', title: 'استشاري باطنة', fee: 300, phone: '0100 111 2201', room: 'عيادة ١', slots: ['09:30', '10:00', '10:30', '11:00', '11:30', '17:00', '17:30', '18:00'] },
    { id: 'd2', name: 'د. منى عبد الرحمن', clinicId: 'endo', title: 'أستاذة غدد صماء', fee: 350, phone: '0100 111 2202', room: 'عيادة ٢', slots: ['10:00', '10:30', '11:00', '12:00', '16:30', '17:00'] },
    { id: 'd3', name: 'د. يوسف حمدي', clinicId: 'hema', title: 'استشاري أمراض دم', fee: 400, phone: '0100 111 2203', room: 'عيادة ٣', slots: ['09:30', '10:30', '11:30', '17:30'] },
    { id: 'd4', name: 'د. سارة فتحي', clinicId: 'derma', title: 'أخصائية جلدية', fee: 250, phone: '0100 111 2204', room: 'عيادة ٤', slots: ['11:00', '11:30', '12:00', '18:00', '18:30'] },
    { id: 'd5', name: 'د. أحمد لطفي', clinicId: 'rheuma', title: 'استشاري روماتيزم', fee: 350, phone: '0100 111 2205', room: 'عيادة ٥', slots: ['09:30', '10:00', '16:00', '16:30'] },
    { id: 'd6', name: 'د. هالة منير', clinicId: 'vascular', title: 'استشارية أوعية دموية', fee: 400, phone: '0100 111 2206', room: 'عيادة ٦', slots: ['10:00', '11:00', '17:00', '18:00'] },
    { id: 'd7', name: 'د. طارق عبد العال', clinicId: 'surgery', title: 'استشاري جراحة عامة', fee: 450, phone: '0100 111 2207', room: 'عيادة ٧', slots: ['09:30', '10:30', '11:30', '12:30'] },
    { id: 'd8', name: 'د. إيمان صابر', clinicId: 'ortho', title: 'استشارية عظام', fee: 350, phone: '0100 111 2208', room: 'عيادة ٨', slots: ['10:00', '10:30', '11:00', '16:30', '17:00', '17:30'] },
    { id: 'd9', name: 'د. عمرو زكي', clinicId: 'internal', title: 'أخصائي باطنة', fee: 300, phone: '0100 111 2209', room: 'عيادة ١', slots: ['12:00', '12:30', '13:00', '19:00', '19:30'] },
    { id: 'd10', name: 'د. نهى رأفت', clinicId: 'endo', title: 'أخصائية غدد', fee: 350, phone: '0100 111 2210', room: 'عيادة ٢', slots: ['12:30', '13:00', '18:30', '19:00'] }
  ];

  const users = [
    { id: 'u1', username: 'admin', demoPassword: '1234', name: 'أ. عبد الله شاكر', role: 'admin', jobTitle: 'المدير الطبي', phone: '0100 200 0001' },
    { id: 'u2', username: 'reception', demoPassword: '1111', name: 'أ. هاني جابر', role: 'reception', jobTitle: 'مسؤول الاستقبال', phone: '0100 200 0002' },
    { id: 'u3', username: 'doctor', demoPassword: '2222', name: 'د. كريم الشاذلي', role: 'doctor', jobTitle: 'استشاري باطنة', phone: '0100 200 0003', doctorId: 'd1' },
    { id: 'u4', username: 'lab', demoPassword: '3333', name: 'أ. طلعت فؤاد', role: 'lab', jobTitle: 'مسؤول المعمل', phone: '0100 200 0004' },
    { id: 'u5', username: 'rad', demoPassword: '4444', name: 'أ. ريهام أنور', role: 'radiology', jobTitle: 'مسؤول الأشعة', phone: '0100 200 0005' },
    { id: 'u6', username: 'nurse', demoPassword: '5555', name: 'أ. سهام راضي', role: 'nurse', jobTitle: 'مسؤول التمريض', phone: '0100 200 0006' }
  ];

  const patients = [
    { id: 'p1', code: 'P-0001', name: 'محمود سيد عبد الحميد', phone: '0101 234 5678', gender: 'male', age: 54, blood: 'O+', address: 'المنيا — شارع كورنيش النيل', allergies: 'بنسلين', chronic: 'ضغط مرتفع', nationalId: '28001011234567' },
    { id: 'p2', code: 'P-0002', name: 'فاطمة أحمد عليوة', phone: '0112 345 6789', gender: 'female', age: 41, blood: 'A+', address: 'المنيا — الحي السابع', allergies: 'لا يوجد', chronic: 'سكر نوع ٢', nationalId: '28502021234568' },
    { id: 'p3', code: 'P-0003', name: 'يوسف إبراهيم حسن', phone: '0122 456 7890', gender: 'male', age: 32, blood: 'B+', address: 'بني مزار — شارع المستشفى', allergies: 'أسبرين', chronic: 'لا يوجد', nationalId: '29403031234569' },
    { id: 'p4', code: 'P-0004', name: 'هدى مصطفى كامل', phone: '0106 567 8901', gender: 'female', age: 28, blood: 'AB+', address: 'المنيا — أرض سلطان', allergies: 'لا يوجد', chronic: 'أنيميا نقص حديد', nationalId: '29804041234570' },
    { id: 'p5', code: 'P-0005', name: 'عبد الرحمن فتحي', phone: '0114 678 9012', gender: 'male', age: 67, blood: 'O-', address: 'مطاي — شارع الجيش', allergies: 'سلفا', chronic: 'قصور كلوي مزمن', nationalId: '25905051234571' },
    { id: 'p6', code: 'P-0006', name: 'سلمى جمال الدين', phone: '0128 789 0123', gender: 'female', age: 35, blood: 'A-', address: 'المنيا — شقة الحمراء', allergies: 'لا يوجد', chronic: 'غدة درقية', nationalId: '29106061234572' },
    { id: 'p7', code: 'P-0007', name: 'محمد عادل شعبان', phone: '0109 890 1234', gender: 'male', age: 45, blood: 'B-', address: 'سمالوط — شارع الترعة', allergies: 'لا يوجد', chronic: 'التهاب كبدي سابق', nationalId: '28107071234573' },
    { id: 'p8', code: 'P-0008', name: 'نادية صبري محمود', phone: '0115 901 2345', gender: 'female', age: 58, blood: 'O+', address: 'المنيا — الشيخ حسين', allergies: 'بنسلين', chronic: 'روماتويد', nationalId: '26808081234574' },
    { id: 'p9', code: 'P-0009', name: 'أحمد سمير عبد الله', phone: '0127 012 3456', gender: 'male', age: 23, blood: 'A+', address: 'المنيا — جامعة المنيا', allergies: 'لا يوجد', chronic: 'لا يوجد', nationalId: '20309091234575' },
    { id: 'p10', code: 'P-0010', name: 'إيمان رفعت سليمان', phone: '0100 123 4567', gender: 'female', age: 49, blood: 'AB-', address: 'المنيا — المنيا الجديدة', allergies: 'لا يوجد', chronic: 'دوالي أوردة', nationalId: '27710101234576' },
    { id: 'p11', code: 'P-0011', name: 'خالد عبد الحكيم', phone: '0111 234 5670', gender: 'male', age: 61, blood: 'B+', address: 'ديرمواس — شارع المحطة', allergies: 'لا يوجد', chronic: 'سكر وضغط', nationalId: '26511111234577' },
    { id: 'p12', code: 'P-0012', name: 'مريم حسام الدين', phone: '0122 345 6780', gender: 'female', age: 31, blood: 'O+', address: 'المنيا — حي الزهراء', allergies: 'مضاد حيوي', chronic: 'لا يوجد', nationalId: '29512121234578' }
  ];

  const labCatalog = [
    { id: 'l-cbc', name: 'صورة دم كاملة CBC', price: 120, unit: '—', range: '4.5 – 11.0', template: 'الكرات البيضاء (WBC)|الهيموجلوبين (Hb)|الصفائح (PLT)' },
    { id: 'l-fbs', name: 'سكر صائم FBS', price: 60, unit: 'mg/dL', range: '70 – 100' },
    { id: 'l-hba1c', name: 'سكر تراكمي HbA1c', price: 180, unit: '%', range: '4.0 – 5.6' },
    { id: 'l-kidney', name: 'وظائف كلى (كرياتينين ويوريا)', price: 150, unit: 'mg/dL', range: 'كرياتينين 0.6 – 1.3' },
    { id: 'l-liver', name: 'وظائف كبد (ALT / AST)', price: 160, unit: 'U/L', range: 'ALT 7 – 45' },
    { id: 'l-lipid', name: 'دهون الدم الكاملة', price: 200, unit: 'mg/dL', range: 'كوليسترول أقل من 200' },
    { id: 'l-tsh', name: 'هرمون الغدة TSH', price: 220, unit: 'mIU/L', range: '0.4 – 4.0' },
    { id: 'l-vitd', name: 'فيتامين د', price: 350, unit: 'ng/mL', range: '30 – 100' },
    { id: 'l-urine', name: 'تحليل بول كامل', price: 70, unit: '—', range: 'سلبي' },
    { id: 'l-crp', name: 'عامل الالتهاب CRP', price: 130, unit: 'mg/L', range: 'أقل من 5' }
  ];

  const radCatalog = [
    { id: 'r-chest', name: 'أشعة عادية على الصدر', price: 250, modality: 'X-Ray' },
    { id: 'r-abdo-us', name: 'سونار على البطن والحوض', price: 400, modality: 'Ultrasound' },
    { id: 'r-doppler', name: 'دوبلر على أوردة الساقين', price: 600, modality: 'Doppler' },
    { id: 'r-knee', name: 'أشعة عادية على الركبة', price: 220, modality: 'X-Ray' },
    { id: 'r-ct-brain', name: 'مقطعية على المخ', price: 1500, modality: 'CT' },
    { id: 'r-mri-spine', name: 'رنين مغناطيسي على الفقرات القطنية', price: 2200, modality: 'MRI' }
  ];

  function build() {
    const today = dayShift(0);
    const tomorrow = dayShift(1);
    const yesterday = dayShift(-1);

    const appts = [
      { id: 'a1', patientId: 'p1', doctorId: 'd1', date: today, time: '09:30', status: 'completed', source: 'online', complaint: 'صداع مستمر وارتفاع في الضغط', createdAt: stamp(0, 8, 10) },
      { id: 'a2', patientId: 'p2', doctorId: 'd2', date: today, time: '10:00', status: 'checked_in', source: 'online', complaint: 'متابعة السكر التراكمي', createdAt: stamp(-1, 19, 40) },
      { id: 'a3', patientId: 'p3', doctorId: 'd1', date: today, time: '10:30', status: 'booked', source: 'online', complaint: 'ألم في المعدة من أسبوع', createdAt: stamp(-1, 21, 5) },
      { id: 'a4', patientId: 'p4', doctorId: 'd3', date: today, time: '11:30', status: 'checked_in', source: 'reception', complaint: 'إرهاق ودوخة', createdAt: stamp(0, 8, 45) },
      { id: 'a5', patientId: 'p5', doctorId: 'd1', date: today, time: '11:00', status: 'booked', source: 'reception', complaint: 'متابعة وظائف الكلى', createdAt: stamp(0, 9, 15) },
      { id: 'a6', patientId: 'p6', doctorId: 'd2', date: today, time: '16:30', status: 'booked', source: 'online', complaint: 'متابعة الغدة الدرقية', createdAt: stamp(-2, 12, 20) },
      { id: 'a7', patientId: 'p7', doctorId: 'd7', date: today, time: '12:30', status: 'booked', source: 'reception', complaint: 'فتق سُري', createdAt: stamp(0, 10, 0) },
      { id: 'a8', patientId: 'p8', doctorId: 'd5', date: today, time: '10:00', status: 'completed', source: 'online', complaint: 'ألم وتورم في مفاصل اليد', createdAt: stamp(-1, 15, 30) },
      { id: 'a9', patientId: 'p9', doctorId: 'd8', date: today, time: '17:00', status: 'booked', source: 'online', complaint: 'التواء في الكاحل بعد مباراة', createdAt: stamp(-1, 23, 10) },
      { id: 'a10', patientId: 'p10', doctorId: 'd6', date: today, time: '18:00', status: 'booked', source: 'reception', complaint: 'دوالي في الساق اليمنى', createdAt: stamp(-3, 11, 0) },
      { id: 'a11', patientId: 'p11', doctorId: 'd1', date: tomorrow, time: '09:30', status: 'booked', source: 'online', complaint: 'متابعة السكر والضغط', createdAt: stamp(0, 7, 50) },
      { id: 'a12', patientId: 'p12', doctorId: 'd4', date: tomorrow, time: '11:00', status: 'booked', source: 'online', complaint: 'طفح جلدي متكرر', createdAt: stamp(-1, 17, 15) },
      { id: 'a13', patientId: 'p4', doctorId: 'd4', date: yesterday, time: '11:30', status: 'completed', source: 'reception', complaint: 'حبوب في الوجه', createdAt: stamp(-2, 9, 0) },
      { id: 'a14', patientId: 'p2', doctorId: 'd1', date: yesterday, time: '10:30', status: 'completed', source: 'online', complaint: 'كحة وضيق نفس', createdAt: stamp(-3, 20, 0) },
      { id: 'a15', patientId: 'p9', doctorId: 'd1', date: yesterday, time: '09:30', status: 'no_show', source: 'online', complaint: 'فحص عام', createdAt: stamp(-2, 14, 0) },
      { id: 'a16', patientId: 'p5', doctorId: 'd1', date: tomorrow, time: '10:30', status: 'booked', source: 'reception', complaint: 'متابعة نتايج التحاليل', createdAt: stamp(0, 8, 30) }
    ];

    const visits = [
      {
        id: 'v1', appointmentId: 'a1', patientId: 'p1', doctorId: 'd1', date: today, time: '09:45',
        complaint: 'صداع مستمر وارتفاع في الضغط',
        vitals: { bp: '150/95', pulse: '88', temp: '37.0', weight: '92' },
        diagnosis: 'ارتفاع ضغط الدم غير المنتظم',
        notes: 'ينصح بتقليل الملح والمتابعة بعد أسبوعين مع قياس الضغط يوميًا.',
        prescription: [
          { drug: 'كونكور ٥ مجم', dose: 'قرص مرة يوميًا صباحًا', duration: '٣٠ يوم' },
          { drug: 'أموكسيل ٥٠٠ مجم', dose: 'كبسولة كل ٨ ساعات', duration: '٧ أيام', note: 'بعد الأكل' }
        ],
        createdAt: stamp(0, 9, 45)
      },
      {
        id: 'v2', appointmentId: 'a8', patientId: 'p8', doctorId: 'd5', date: today, time: '10:20',
        complaint: 'ألم وتورم في مفاصل اليد',
        vitals: { bp: '130/85', pulse: '76', temp: '36.8', weight: '70' },
        diagnosis: 'روماتويد مفاصل نشط',
        notes: 'استكمال العلاج البيولوجي، ومتابعة إنزيمات الكبد شهريًا.',
        prescription: [
          { drug: 'ميثوتريكسات ٢.٥ مجم', dose: '٣ أقراص مرة أسبوعيًا', duration: '٨ أسابيع' },
          { drug: 'فوليك أسيد ٥ مجم', dose: 'قرص يوميًا', duration: '٨ أسابيع' }
        ],
        createdAt: stamp(0, 10, 20)
      },
      {
        id: 'v3', appointmentId: 'a13', patientId: 'p4', doctorId: 'd4', date: yesterday, time: '11:50',
        complaint: 'حبوب في الوجه',
        vitals: { bp: '110/70', pulse: '80', temp: '36.6', weight: '58' },
        diagnosis: 'حبوب شبابية بسيطة',
        notes: 'غسول لطيف ودهان موضعي، وتقليل منتجات الألبان.',
        prescription: [{ drug: 'بنزويل بيروكسيد ٢.٥٪', dose: 'دهان مساءً', duration: '٦ أسابيع' }],
        createdAt: stamp(-1, 11, 50)
      }
    ];

    const labOrders = [
      { id: 'lo1', patientId: 'p2', doctorId: 'd2', appointmentId: 'a2', testId: 'l-hba1c', testName: 'سكر تراكمي HbA1c', price: 180, status: 'resulted', orderedAt: stamp(0, 8, 55), collectedAt: stamp(0, 9, 20), resultedAt: stamp(0, 10, 5), result: { values: [{ name: 'HbA1c', value: '7.4', unit: '%', range: '4.0 – 5.6' }], note: 'أعلى من المعدل — يحتاج تعديل جرعة العلاج.' } },
      { id: 'lo2', patientId: 'p4', doctorId: 'd3', appointmentId: 'a4', testId: 'l-cbc', testName: 'صورة دم كاملة CBC', price: 120, status: 'collected', orderedAt: stamp(0, 9, 0), collectedAt: stamp(0, 9, 30) },
      { id: 'lo3', patientId: 'p5', doctorId: 'd1', appointmentId: null, testId: 'l-kidney', testName: 'وظائف كلى (كرياتينين ويوريا)', price: 150, status: 'approved', orderedAt: stamp(-2, 12, 0), collectedAt: stamp(-2, 12, 20), resultedAt: stamp(-1, 9, 0), approvedAt: stamp(-1, 10, 0), result: { values: [{ name: 'كرياتينين', value: '1.9', unit: 'mg/dL', range: '0.6 – 1.3' }], note: 'قصور كلوي مزمن — متابعة كل ٣ شهور.' } },
      { id: 'lo4', patientId: 'p8', doctorId: 'd5', appointmentId: 'a8', testId: 'l-crp', testName: 'عامل الالتهاب CRP', price: 130, status: 'ordered', orderedAt: stamp(0, 10, 25) },
      { id: 'lo5', patientId: 'p1', doctorId: 'd1', appointmentId: 'a1', testId: 'l-lipid', testName: 'دهون الدم الكاملة', price: 200, status: 'ordered', orderedAt: stamp(0, 9, 50) },
      { id: 'lo6', patientId: 'p11', doctorId: 'd1', appointmentId: null, testId: 'l-fbs', testName: 'سكر صائم FBS', price: 60, status: 'approved', orderedAt: stamp(-3, 10, 0), collectedAt: stamp(-3, 10, 15), resultedAt: stamp(-3, 12, 0), approvedAt: stamp(-3, 12, 30), result: { values: [{ name: 'سكر صائم', value: '168', unit: 'mg/dL', range: '70 – 100' }], note: 'سكر صائم مرتفع.' } }
    ];

    const radOrders = [
      { id: 'ro1', patientId: 'p10', doctorId: 'd6', appointmentId: 'a10', studyId: 'r-doppler', studyName: 'دوبلر على أوردة الساقين', price: 600, status: 'ordered', orderedAt: stamp(0, 11, 10) },
      { id: 'ro2', patientId: 'p9', doctorId: 'd8', appointmentId: 'a9', studyId: 'r-knee', studyName: 'أشعة عادية على الركبة', price: 220, status: 'in_progress', orderedAt: stamp(0, 12, 0) },
      { id: 'ro3', patientId: 'p2', doctorId: 'd1', appointmentId: 'a14', studyId: 'r-chest', studyName: 'أشعة عادية على الصدر', price: 250, status: 'reported', orderedAt: stamp(-1, 10, 0), reportAt: stamp(-1, 13, 0), report: { findings: 'لا توجد بؤر إشعاعية بالرئتين. القلب بحجمه الطبيعي.', impression: 'أشعة صدر طبيعية.' } },
      { id: 'ro4', patientId: 'p6', doctorId: 'd2', appointmentId: null, studyId: 'r-abdo-us', studyName: 'سونار على البطن والحوض', price: 400, status: 'approved', orderedAt: stamp(-2, 11, 0), reportAt: stamp(-1, 12, 0), approvedAt: stamp(-1, 13, 30), report: { findings: 'الكبد والطحال بحجم طبيعي. لا حصوات بالمرارة أو الكلى.', impression: 'سونار طبيعي.' } },
      { id: 'ro5', patientId: 'p7', doctorId: 'd7', appointmentId: 'a7', studyId: 'r-ct-brain', studyName: 'مقطعية على المخ', price: 1500, status: 'ordered', orderedAt: stamp(0, 10, 30) }
    ];

    const invoices = [
      { id: 'inv1', patientId: 'p1', appointmentId: 'a1', items: [{ label: 'كشف باطنة عامة', amount: 300 }, { label: 'دهون الدم الكاملة', amount: 200 }], paid: 500, method: 'كاش', status: 'paid', createdAt: stamp(0, 9, 55) },
      { id: 'inv2', patientId: 'p2', appointmentId: 'a2', items: [{ label: 'كشف غدد صماء وسكر', amount: 350 }, { label: 'سكر تراكمي HbA1c', amount: 180 }], paid: 0, status: 'unpaid', createdAt: stamp(0, 9, 5) },
      { id: 'inv3', patientId: 'p5', appointmentId: null, items: [{ label: 'وظائف كلى', amount: 150 }], paid: 150, method: 'فيزا', status: 'paid', createdAt: stamp(-2, 12, 30) },
      { id: 'inv4', patientId: 'p4', appointmentId: 'a13', items: [{ label: 'كشف جلدية', amount: 250 }], paid: 0, status: 'unpaid', createdAt: stamp(-1, 12, 10) },
      { id: 'inv5', patientId: 'p8', appointmentId: 'a8', items: [{ label: 'كشف روماتيزم', amount: 350 }, { label: 'عامل الالتهاب CRP', amount: 130 }], paid: 200, method: 'كاش', status: 'partial', createdAt: stamp(0, 10, 40) },
      { id: 'inv6', patientId: 'p11', appointmentId: null, items: [{ label: 'سكر صائم', amount: 60 }], paid: 60, method: 'كاش', status: 'paid', createdAt: stamp(-3, 10, 20) },
      { id: 'inv7', patientId: 'p6', appointmentId: null, items: [{ label: 'سونار على البطن والحوض', amount: 400 }], paid: 400, method: 'فيزا', status: 'paid', createdAt: stamp(-2, 11, 20) },
      { id: 'inv8', patientId: 'p9', appointmentId: 'a9', items: [{ label: 'أشعة على الركبة', amount: 220 }], paid: 0, status: 'unpaid', createdAt: stamp(0, 12, 5) }
    ];

    return {
      version: 3,
      seededAt: new Date().toISOString(),
      hospital: {
        name: 'صحتك أمانة',
        tagline: 'رعاية متكاملة على مدار الساعة',
        hotline: '086 200 0000',
        whatsapp: '0100 200 0000',
        address: 'شارع كورنيش النيل، المنيا، مصر',
        email: 'info@sahatek-amana.example',
        currency: 'ج.م'
      },
      clinics,
      services,
      doctors,
      users,
      patients,
      appointments: appts,
      visits,
      labOrders,
      radOrders,
      invoices,
      audit: [],
      settings: { vat: 0, invoicePrefix: 'INV', receiptFooter: 'شكرًا لثقتكم في مستشفى صحتك أمانة — الأسعار والبيانات في هذا الديمو تجريبية.' },
      catalogs: { lab: labCatalog, rad: radCatalog }
    };
  }

  H.seed = build;
})();
