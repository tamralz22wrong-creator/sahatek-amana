/* صحتك أمانة — نسخة النشر: core + ui + site + views + modals + boot */

/* ===== core.js ===== */
/* صحتك أمانة — الصلاحيات ومخزن البيانات (كل تعديل يمر من هنا) */
(function () {
  const H = (window.HMS = window.HMS || {});
  const KEY = 'hms.v3';

  /* ---------- أدوات صغيرة ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const todayISO = () => iso(new Date());
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }
  const uid = (p) => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const money = (n) => (Math.round(Number(n) || 0)).toLocaleString('en-US') + ' جنيه';
  const AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function arDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return AR_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function arShort(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()];
  }
  function arTime(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* ---------- الصلاحيات ---------- */
  const CAPS = {
    'dashboard.view': 'لوحة المؤشرات',
    'appointment.view': 'عرض المواعيد',
    'appointment.create': 'حجز موعد',
    'appointment.cancel': 'إلغاء موعد',
    'appointment.checkin': 'تسجيل وصول',
    'appointment.start': 'بدء الكشف',
    'appointment.complete': 'إنهاء الكشف',
    'patient.view': 'عرض المرضى',
    'patient.create': 'فتح ملف مريض',
    'patient.update': 'تعديل بيانات مريض',
    'patient.file': 'الملف الطبي الكامل',
    'visit.create': 'تسجيل زيارة وروشتة',
    'vitals.record': 'تسجيل العلامات الحيوية',
    'order.lab.create': 'طلب تحاليل',
    'order.rad.create': 'طلب أشعة',
    'lab.work': 'شغل المعمل',
    'lab.result.enter': 'إدخال نتيجة تحليل',
    'lab.result.approve': 'اعتماد نتيجة تحليل',
    'rad.work': 'شغل الأشعة',
    'rad.report.enter': 'كتابة تقرير أشعة',
    'rad.report.approve': 'اعتماد تقرير أشعة',
    'invoice.view': 'عرض الفواتير',
    'invoice.create': 'إنشاء فاتورة',
    'invoice.collect': 'تحصيل',
    'report.view': 'التقارير',
    'staff.manage': 'إدارة الموظفين',
    'settings.manage': 'الإعدادات',
    'audit.view': 'سجل العمليات',
    'demo.reset': 'إرجاع بيانات الديمو'
  };

  const ROLES = {
    admin: {
      label: 'مدير النظام',
      summary: 'كل الشاشات وكل الإجراءات: الموظفين، التحصيل، اعتماد النتايج، والتقارير.',
      caps: Object.keys(CAPS)
    },
    reception: {
      label: 'استقبال',
      summary: 'الاستقبال والحجز: تسجيل وصول، حجز وإلغاء مواعيد، فتح ملفات مرضى، وتحصيل الفواتير. مش بيشوف المعمل والأشعة ولا الموظفين.',
      caps: ['dashboard.view', 'appointment.view', 'appointment.create', 'appointment.cancel', 'appointment.checkin', 'patient.view', 'patient.create', 'patient.update', 'invoice.view', 'invoice.create', 'invoice.collect']
    },
    doctor: {
      label: 'طبيب',
      summary: 'طابوره هو بس: بدء الكشف وإنهاؤه، طلب تحاليل وأشعة، قراءة النتايج، وكتابة الروشتة. مش بيحصّل فلوس ولا بيحجز لغيره.',
      caps: ['dashboard.view', 'appointment.view', 'appointment.start', 'appointment.complete', 'patient.view', 'patient.file', 'visit.create', 'order.lab.create', 'order.rad.create']
    },
    lab: {
      label: 'معمل',
      summary: 'المعمل بس: استلام العينة، إدخال النتيجة، واعتمادها. بيشوف بيانات المريض الأساسية، ومش بيشوف أشعة ولا مواعيد ولا فواتير.',
      caps: ['dashboard.view', 'patient.view', 'lab.work', 'lab.result.enter', 'lab.result.approve']
    },
    radiology: {
      label: 'أشعة',
      summary: 'الأشعة بس: بدء التصوير، كتابة التقرير، واعتماده. بيشوف بيانات المريض الأساسية، ومش بيشوف معمل ولا مواعيد ولا فواتير.',
      caps: ['dashboard.view', 'patient.view', 'rad.work', 'rad.report.enter', 'rad.report.approve']
    },
    nurse: {
      label: 'تمريض',
      summary: 'الاستقبال والطابور: تسجيل وصول المرضى، العلامات الحيوية، ومتابعة حالة الطابور. مش بيحجز ولا بيحصّل ولا بيعدّل نتايج.',
      caps: ['dashboard.view', 'appointment.view', 'appointment.checkin', 'patient.view', 'patient.file', 'vitals.record']
    }
  };

  function can(role, cap) {
    const r = ROLES[role];
    return !!r && (r.caps === '*' || r.caps.indexOf(cap) !== -1);
  }

  function Denied(cap) {
    const err = new Error('مالكش صلاحية: ' + (CAPS[cap] || cap));
    err.code = 'denied';
    err.cap = cap;
    return err;
  }

  /* ---------- المخزن ---------- */
  let db = null;
  const listeners = [];

  function seedPasswords(data) {
    data.users = data.users.map((u) => {
      const salt = hash(u.username + ':sahatek-amana');
      const passwordHash = hash(salt + ':' + u.demoPassword);
      return Object.assign({}, u, { salt, passwordHash });
    });
    return data;
  }

  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 3) { db = parsed; return db; }
      } catch (e) { /* تالفة — نعيد التهيئة */ }
    }
    db = seedPasswords(H.seed());
    save();
    return db;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* مساحة ممتلئة أو متصفح مانع */ }
    listeners.forEach((fn) => { try { fn(db); } catch (e) {} });
  }

  const get = () => db;
  const onChange = (fn) => listeners.push(fn);

  /* ---------- سجل العمليات ---------- */
  function log(actor, action, entity, entityId, detail) {
    db.audit.unshift({
      id: uid('log'),
      at: new Date().toISOString(),
      userId: actor ? actor.id : null,
      userName: actor ? actor.name : 'زائر',
      role: actor ? actor.role : 'guest',
      action,
      entity,
      entityId: entityId || '',
      detail: detail || ''
    });
    if (db.audit.length > 400) db.audit.length = 400;
  }

  function guard(actor, cap) {
    if (!actor) throw Denied(cap);
    if (!can(actor.role, cap)) {
      log(actor, 'denied', 'permission', cap, 'محاولة إجراء غير مسموح');
      save();
      throw Denied(cap);
    }
  }

  /* ---------- استعلامات مساعدة ---------- */
  const findAppt = (id) => db.appointments.find((a) => a.id === id);
  const findPatient = (id) => db.patients.find((p) => p.id === id);
  const findDoctor = (id) => db.doctors.find((d) => d.id === id);
  const findClinic = (id) => db.clinics.find((c) => c.id === id);
  const doctorOf = (actor) => (actor && actor.doctorId) || null;

  function ownsPatient(actor, patientId) {
    if (!actor) return false;
    if (actor.role !== 'doctor') return true;
    const dId = doctorOf(actor);
    if (!dId) return false;
    return db.appointments.some((a) => a.patientId === patientId && a.doctorId === dId) ||
      db.visits.some((v) => v.patientId === patientId && v.doctorId === dId) ||
      db.labOrders.some((o) => o.patientId === patientId && o.doctorId === dId) ||
      db.radOrders.some((o) => o.patientId === patientId && o.doctorId === dId);
  }

  function invoiceTotals(inv) {
    const total = inv.items.reduce((s, i) => s + Number(i.amount || 0), 0);
    const paid = Number(inv.paid || 0);
    return { total, paid, due: Math.max(0, total - paid), status: paid <= 0 ? 'unpaid' : paid >= total ? 'paid' : 'partial' };
  }

  function apptStatusLabel(s) {
    return {
      booked: 'محجوز', checked_in: 'وصل', in_consult: 'في الكشف', completed: 'خلص',
      cancelled: 'ملغي', no_show: 'ماجاش'
    }[s] || s;
  }

  /* ---------- الواجهة البرمجية ---------- */
  const api = {
    CAPS, ROLES, can, Denied,
    money, arDate, arShort, arTime, todayISO, apptStatusLabel, invoiceTotals,
    get, onChange, save,

    login(username, password) {
      const u = db.users.find((x) => x.username === String(username || '').trim().toLowerCase());
      if (!u) return null;
      const attempt = hash(u.salt + ':' + String(password || ''));
      if (attempt !== u.passwordHash) return null;
      const actor = { id: u.id, name: u.name, role: u.role, jobTitle: u.jobTitle, doctorId: u.doctorId || null, username: u.username };
      log(actor, 'login', 'session', u.id, 'تسجيل دخول');
      save();
      return actor;
    },

    /* ----- المواعيد ----- */
    appointments(actor, filter) {
      guard(actor, 'appointment.view');
      const f = filter || {};
      let rows = db.appointments.slice();
      if (actor.role === 'doctor') rows = rows.filter((a) => a.doctorId === doctorOf(actor));
      if (f.date) rows = rows.filter((a) => a.date === f.date);
      if (f.status) rows = rows.filter((a) => a.status === f.status);
      if (f.doctorId) rows = rows.filter((a) => a.doctorId === f.doctorId);
      if (f.patientId) rows = rows.filter((a) => a.patientId === f.patientId);
      return rows
        .map((a) => Object.assign({}, a, {
          patient: findPatient(a.patientId),
          doctor: findDoctor(a.doctorId),
          clinic: findClinic((findDoctor(a.doctorId) || {}).clinicId)
        }))
        .sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
    },

    book(actor, payload) {
      const isStaff = actor && can(actor.role, 'appointment.create');
      if (!isStaff && !payload.publicBooking) throw Denied('appointment.create');
      const doctor = findDoctor(payload.doctorId);
      if (!doctor) throw new Error('اختار الطبيب');
      if (!payload.patientId && !payload.patientName) throw new Error('اسم المريض مطلوب');
      const taken = db.appointments.some((a) => a.doctorId === doctor.id && a.date === payload.date && a.time === payload.time && a.status !== 'cancelled');
      if (taken) throw new Error('الميعاد ده محجوز، اختار ميعاد تاني');

      let patientId = payload.patientId;
      if (!patientId) {
        const phone = String(payload.patientPhone || '').replace(/\s/g, '');
        const existing = db.patients.find((p) => p.phone.replace(/\s/g, '') === phone);
        if (existing) patientId = existing.id;
        else {
          const seq = db.patients.length + 1;
          const p = {
            id: uid('p'), code: 'P-' + String(seq).padStart(4, '0'), name: payload.patientName,
            phone: payload.patientPhone || '', gender: payload.gender || 'male', age: Number(payload.age) || null,
            blood: '', address: '', allergies: '', chronic: '', nationalId: '', createdAt: new Date().toISOString()
          };
          db.patients.push(p);
          patientId = p.id;
        }
      }
      const appt = {
        id: uid('a'), patientId, doctorId: doctor.id, date: payload.date, time: payload.time,
        status: 'booked', source: payload.publicBooking ? 'online' : 'reception',
        complaint: payload.complaint || '', createdAt: new Date().toISOString(),
        createdBy: actor ? actor.name : 'حجز أونلاين'
      };
      db.appointments.push(appt);
      log(actor, 'appointment.create', 'appointment', appt.id, doctor.name + ' — ' + payload.date + ' ' + payload.time);
      save();
      return appt;
    },

    setAppointmentStatus(actor, id, status) {
      const cap = { checked_in: 'appointment.checkin', cancelled: 'appointment.cancel', in_consult: 'appointment.start', completed: 'appointment.complete', no_show: 'appointment.checkin' }[status];
      if (!cap) throw new Error('حالة غير معروفة');
      guard(actor, cap);
      const appt = findAppt(id);
      if (!appt) throw new Error('الموعد مش موجود');
      if (actor.role === 'doctor' && appt.doctorId !== doctorOf(actor)) throw Denied(cap);
      appt.status = status;
      if (status === 'checked_in') appt.checkedInAt = new Date().toISOString();
      if (status === 'completed') appt.completedAt = new Date().toISOString();
      log(actor, 'appointment.' + status, 'appointment', id, apptStatusLabel(status));
      save();
      return appt;
    },

    /* ----- المرضى ----- */
    patients(actor, q) {
      guard(actor, 'patient.view');
      let rows = db.patients.slice();
      if (actor.role === 'doctor') rows = rows.filter((p) => ownsPatient(actor, p.id));
      if (q) {
        const s = String(q).trim().toLowerCase();
        rows = rows.filter((p) => (p.name + ' ' + p.phone + ' ' + p.code).toLowerCase().indexOf(s) !== -1);
      }
      return rows.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    },

    patient(actor, id) {
      guard(actor, 'patient.view');
      const p = findPatient(id);
      if (!p) throw new Error('الملف مش موجود');
      if (!ownsPatient(actor, id)) throw Denied('patient.file');
      return p;
    },

    patientFile(actor, id) {
      guard(actor, 'patient.file');
      const p = findPatient(id);
      if (!p) throw new Error('الملف مش موجود');
      if (!ownsPatient(actor, id)) throw Denied('patient.file');
      const mine = (rows) => (actor.role === 'doctor' ? rows.filter((r) => r.doctorId === doctorOf(actor)) : rows);
      return {
        patient: p,
        appointments: mine(db.appointments.filter((a) => a.patientId === id)).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)),
        visits: mine(db.visits.filter((v) => v.patientId === id)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        labs: mine(db.labOrders.filter((o) => o.patientId === id)).sort((a, b) => b.orderedAt.localeCompare(a.orderedAt)),
        rads: mine(db.radOrders.filter((o) => o.patientId === id)).sort((a, b) => b.orderedAt.localeCompare(a.orderedAt)),
        invoices: can(actor.role, 'invoice.view') ? db.invoices.filter((i) => i.patientId === id) : []
      };
    },

    createPatient(actor, payload) {
      guard(actor, 'patient.create');
      if (!payload.name) throw new Error('اسم المريض مطلوب');
      const seq = db.patients.length + 1;
      const p = Object.assign({
        id: uid('p'), code: 'P-' + String(seq).padStart(4, '0'), createdAt: new Date().toISOString(),
        gender: 'male', age: null, blood: '', address: '', allergies: '', chronic: '', nationalId: '', phone: ''
      }, payload);
      db.patients.push(p);
      log(actor, 'patient.create', 'patient', p.id, p.name);
      save();
      return p;
    },

    updatePatient(actor, id, patch) {
      guard(actor, 'patient.update');
      const p = findPatient(id);
      if (!p) throw new Error('الملف مش موجود');
      Object.keys(patch).forEach((k) => { if (patch[k] !== undefined) p[k] = patch[k]; });
      log(actor, 'patient.update', 'patient', id, p.name);
      save();
      return p;
    },

    /* ----- الزيارة والروشتة ----- */
    createVisit(actor, payload) {
      guard(actor, 'visit.create');
      const appt = findAppt(payload.appointmentId);
      if (!appt) throw new Error('الموعد مش موجود');
      if (actor.role === 'doctor' && appt.doctorId !== doctorOf(actor)) throw Denied('visit.create');
      const visit = {
        id: uid('v'), appointmentId: appt.id, patientId: appt.patientId, doctorId: appt.doctorId,
        date: appt.date, time: appt.time, complaint: payload.complaint || appt.complaint,
        vitals: payload.vitals || {}, diagnosis: payload.diagnosis || '',
        notes: payload.notes || '', prescription: payload.prescription || [],
        createdAt: new Date().toISOString()
      };
      db.visits.push(visit);
      appt.status = 'completed';
      appt.completedAt = visit.createdAt;
      log(actor, 'visit.create', 'visit', visit.id, 'تشخيص: ' + visit.diagnosis);
      save();
      return visit;
    },

    recordVitals(actor, patientId, vitals) {
      guard(actor, 'vitals.record');
      const p = findPatient(patientId);
      if (!p) throw new Error('الملف مش موجود');
      p.lastVitals = Object.assign({ at: new Date().toISOString(), by: actor.name }, vitals);
      log(actor, 'vitals.record', 'patient', patientId, 'ضغط ' + (vitals.bp || '—'));
      save();
      return p;
    },

    /* ----- المعمل ----- */
    labOrders(actor, filter) {
      guard(actor, 'lab.work');
      const f = filter || {};
      let rows = db.labOrders.slice();
      if (actor.role === 'doctor') rows = rows.filter((o) => o.doctorId === doctorOf(actor));
      if (f.status) rows = rows.filter((o) => o.status === f.status);
      return rows.map((o) => Object.assign({}, o, { patient: findPatient(o.patientId), doctor: findDoctor(o.doctorId) }))
        .sort((a, b) => b.orderedAt.localeCompare(a.orderedAt));
    },

    createLabOrder(actor, payload) {
      guard(actor, 'order.lab.create');
      const test = db.catalogs.lab.find((t) => t.id === payload.testId);
      if (!test) throw new Error('اختار التحليل');
      const appt = payload.appointmentId ? findAppt(payload.appointmentId) : null;
      if (appt && actor.role === 'doctor' && appt.doctorId !== doctorOf(actor)) throw Denied('order.lab.create');
      const order = {
        id: uid('lo'), patientId: payload.patientId, doctorId: actor.doctorId || payload.doctorId,
        appointmentId: payload.appointmentId || null, testId: test.id, testName: test.name, price: test.price,
        status: 'ordered', orderedAt: new Date().toISOString(), result: null
      };
      db.labOrders.push(order);
      log(actor, 'order.lab.create', 'labOrder', order.id, test.name);
      save();
      return order;
    },

    labCollect(actor, id) {
      guard(actor, 'lab.work');
      const o = db.labOrders.find((x) => x.id === id);
      if (!o) throw new Error('الطلب مش موجود');
      if (o.status !== 'ordered') throw new Error('الطلب مش في انتظار العينة');
      o.status = 'collected';
      o.collectedAt = new Date().toISOString();
      log(actor, 'lab.collect', 'labOrder', id, o.testName);
      save();
      return o;
    },

    labResult(actor, id, values, note) {
      guard(actor, 'lab.result.enter');
      const o = db.labOrders.find((x) => x.id === id);
      if (!o) throw new Error('الطلب مش موجود');
      if (o.status === 'approved') throw new Error('النتيجة معتمدة ومش بتتعدل');
      const clean = (values || []).filter((v) => v && String(v.name || '').trim());
      if (!clean.length) throw new Error('اكتب نتيجة واحدة على الأقل');
      o.result = { values: clean, note: note || '' };
      o.status = 'resulted';
      o.resultedAt = new Date().toISOString();
      log(actor, 'lab.result', 'labOrder', id, o.testName);
      save();
      return o;
    },

    labApprove(actor, id) {
      guard(actor, 'lab.result.approve');
      const o = db.labOrders.find((x) => x.id === id);
      if (!o) throw new Error('الطلب مش موجود');
      if (o.status !== 'resulted') throw new Error('مفيش نتيجة للاعتماد');
      o.status = 'approved';
      o.approvedAt = new Date().toISOString();
      o.approvedBy = actor.name;
      log(actor, 'lab.approve', 'labOrder', id, o.testName);
      save();
      return o;
    },

    /* ----- الأشعة ----- */
    radOrders(actor, filter) {
      guard(actor, 'rad.work');
      const f = filter || {};
      let rows = db.radOrders.slice();
      if (actor.role === 'doctor') rows = rows.filter((o) => o.doctorId === doctorOf(actor));
      if (f.status) rows = rows.filter((o) => o.status === f.status);
      return rows.map((o) => Object.assign({}, o, { patient: findPatient(o.patientId), doctor: findDoctor(o.doctorId) }))
        .sort((a, b) => b.orderedAt.localeCompare(a.orderedAt));
    },

    createRadOrder(actor, payload) {
      guard(actor, 'order.rad.create');
      const study = db.catalogs.rad.find((s) => s.id === payload.studyId);
      if (!study) throw new Error('اختار الأشعة');
      const appt = payload.appointmentId ? findAppt(payload.appointmentId) : null;
      if (appt && actor.role === 'doctor' && appt.doctorId !== doctorOf(actor)) throw Denied('order.rad.create');
      const order = {
        id: uid('ro'), patientId: payload.patientId, doctorId: actor.doctorId || payload.doctorId,
        appointmentId: payload.appointmentId || null, studyId: study.id, studyName: study.name, price: study.price,
        status: 'ordered', orderedAt: new Date().toISOString(), report: null
      };
      db.radOrders.push(order);
      log(actor, 'order.rad.create', 'radOrder', order.id, study.name);
      save();
      return order;
    },

    radStart(actor, id) {
      guard(actor, 'rad.work');
      const o = db.radOrders.find((x) => x.id === id);
      if (!o) throw new Error('الطلب مش موجود');
      o.status = 'in_progress';
      o.startedAt = new Date().toISOString();
      log(actor, 'rad.start', 'radOrder', id, o.studyName);
      save();
      return o;
    },

    radReport(actor, id, findings, impression) {
      guard(actor, 'rad.report.enter');
      const o = db.radOrders.find((x) => x.id === id);
      if (!o) throw new Error('الطلب مش موجود');
      if (!findings || !impression) throw new Error('اكتب النتيجة والانطباع');
      o.report = { findings, impression };
      o.status = 'reported';
      o.reportAt = new Date().toISOString();
      log(actor, 'rad.report', 'radOrder', id, o.studyName);
      save();
      return o;
    },

    radApprove(actor, id) {
      guard(actor, 'rad.report.approve');
      const o = db.radOrders.find((x) => x.id === id);
      if (!o) throw new Error('الطلب مش موجود');
      if (o.status !== 'reported') throw new Error('مفيش تقرير للاعتماد');
      o.status = 'approved';
      o.approvedAt = new Date().toISOString();
      o.approvedBy = actor.name;
      log(actor, 'rad.approve', 'radOrder', id, o.studyName);
      save();
      return o;
    },

    /* ----- الفواتير ----- */
    invoices(actor, filter) {
      guard(actor, 'invoice.view');
      const f = filter || {};
      let rows = db.invoices.slice();
      if (f.status) rows = rows.filter((i) => invoiceTotals(i).status === f.status);
      return rows.map((i) => Object.assign({}, i, { patient: findPatient(i.patientId), totals: invoiceTotals(i) }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    createInvoice(actor, payload) {
      guard(actor, 'invoice.create');
      const items = (payload.items || []).filter((i) => i && i.label && Number(i.amount) > 0);
      if (!items.length) throw new Error('ضيف بند واحد على الأقل');
      const inv = {
        id: uid('inv'), patientId: payload.patientId, appointmentId: payload.appointmentId || null,
        items: items.map((i) => ({ label: i.label, amount: Number(i.amount) })),
        paid: 0, status: 'unpaid', createdAt: new Date().toISOString(), createdBy: actor.name
      };
      db.invoices.push(inv);
      log(actor, 'invoice.create', 'invoice', inv.id, money(items.reduce((s, i) => s + Number(i.amount), 0)));
      save();
      return inv;
    },

    collect(actor, id, amount, method) {
      guard(actor, 'invoice.collect');
      const inv = db.invoices.find((x) => x.id === id);
      if (!inv) throw new Error('الفاتورة مش موجودة');
      const t = invoiceTotals(inv);
      const val = Number(amount);
      if (!(val > 0)) throw new Error('المبلغ لازم يكون أكبر من صفر');
      if (val > t.due) throw new Error('المبلغ أكبر من المتبقي (' + money(t.due) + ')');
      inv.paid = t.paid + val;
      inv.payments = (inv.payments || []).concat([{ amount: val, method: method || 'كاش', at: new Date().toISOString(), by: actor.name }]);
      inv.method = method || inv.method || 'كاش';
      inv.status = invoiceTotals(inv).status;
      log(actor, 'invoice.collect', 'invoice', id, money(val) + ' — ' + (method || 'كاش'));
      save();
      return inv;
    },

    /* ----- الموظفين ----- */
    staff(actor) {
      guard(actor, 'staff.manage');
      return db.users.map((u) => ({ id: u.id, name: u.name, username: u.username, role: u.role, jobTitle: u.jobTitle, phone: u.phone, active: u.active !== false }));
    },

    setStaffActive(actor, id, active) {
      guard(actor, 'staff.manage');
      const u = db.users.find((x) => x.id === id);
      if (!u) throw new Error('الموظف مش موجود');
      if (u.username === 'admin') throw new Error('حساب مدير النظام مش بيتقفل');
      u.active = !!active;
      log(actor, active ? 'staff.enable' : 'staff.disable', 'user', id, u.name);
      save();
      return u;
    },

    /* ----- التقارير ----- */
    report(actor, from, to) {
      guard(actor, 'report.view');
      const f = from || db.appointments.reduce((m, a) => (a.date < m ? a.date : m), todayISO());
      const t = to || todayISO();
      const inRange = (d) => d >= f && d <= t;
      const appts = db.appointments.filter((a) => inRange(a.date));
      const invoices = db.invoices.filter((i) => inRange((i.createdAt || '').slice(0, 10)));
      const revenue = invoices.reduce((s, i) => s + Number(i.paid || 0), 0);
      const billed = invoices.reduce((s, i) => s + invoiceTotals(i).total, 0);
      const byClinic = db.clinics.map((c) => ({
        clinic: c,
        count: appts.filter((a) => (findDoctor(a.doctorId) || {}).clinicId === c.id).length,
        revenue: invoices.reduce((s, i) => {
          const a = db.appointments.find((x) => x.id === i.appointmentId);
          return s + ((a && (findDoctor(a.doctorId) || {}).clinicId === c.id) ? Number(i.paid || 0) : 0);
        }, 0)
      })).sort((a, b) => b.count - a.count);
      const byDoctor = db.doctors.map((d) => ({
        doctor: d,
        count: appts.filter((a) => a.doctorId === d.id).length,
        completed: appts.filter((a) => a.doctorId === d.id && a.status === 'completed').length
      })).sort((a, b) => b.count - a.count);
      const statusCount = (s) => appts.filter((a) => a.status === s).length;
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = iso(d);
        days.push({ date: key, paid: db.invoices.filter((x) => (x.createdAt || '').slice(0, 10) === key).reduce((s, x) => s + Number(x.paid || 0), 0) });
      }
      return {
        from: f, to: t,
        appointments: appts.length,
        completed: statusCount('completed'),
        cancelled: statusCount('cancelled'),
        noShow: statusCount('no_show'),
        newPatients: db.patients.filter((p) => p.createdAt && inRange(p.createdAt.slice(0, 10))).length,
        revenue, billed, due: Math.max(0, billed - revenue),
        collectionRate: billed ? Math.round((revenue / billed) * 100) : 0,
        labs: db.labOrders.filter((o) => inRange((o.orderedAt || '').slice(0, 10))).length,
        rads: db.radOrders.filter((o) => inRange((o.orderedAt || '').slice(0, 10))).length,
        byClinic, byDoctor, days
      };
    },

    /* ----- لوحة المؤشرات ----- */
    dashboard(actor) {
      guard(actor, 'dashboard.view');
      const d = todayISO();
      const mine = actor.role === 'doctor'
        ? db.appointments.filter((a) => a.doctorId === doctorOf(actor))
        : db.appointments;
      const today = mine.filter((a) => a.date === d);
      const out = {
        todayCount: today.length,
        waiting: today.filter((a) => a.status === 'booked').length,
        checkedIn: today.filter((a) => a.status === 'checked_in').length,
        completed: today.filter((a) => a.status === 'completed').length,
        labPending: db.labOrders.filter((o) => o.status === 'ordered' || o.status === 'collected').length,
        labReady: db.labOrders.filter((o) => o.status === 'resulted').length,
        radPending: db.radOrders.filter((o) => o.status === 'ordered' || o.status === 'in_progress').length,
        radReady: db.radOrders.filter((o) => o.status === 'reported').length,
        queue: today.filter((a) => a.status === 'checked_in' || a.status === 'in_consult')
          .map((a) => Object.assign({}, a, { patient: findPatient(a.patientId), doctor: findDoctor(a.doctorId), clinic: findClinic((findDoctor(a.doctorId) || {}).clinicId) }))
          .sort((a, b) => a.time.localeCompare(b.time)),
        myAppointments: today.filter((a) => a.status === 'booked' || a.status === 'checked_in' || a.status === 'in_consult')
          .map((a) => Object.assign({}, a, { patient: findPatient(a.patientId), doctor: findDoctor(a.doctorId), clinic: findClinic((findDoctor(a.doctorId) || {}).clinicId) }))
          .sort((a, b) => a.time.localeCompare(b.time))
      };
      if (can(actor.role, 'invoice.view')) {
        const inv = db.invoices.map(invoiceTotals);
        out.collectedToday = db.invoices.filter((i) => (i.createdAt || '').slice(0, 10) === d).reduce((s, i) => s + Number(i.paid || 0), 0);
        out.dueTotal = inv.reduce((s, i) => s + i.due, 0);
      }
      if (can(actor.role, 'patient.view')) out.patientCount = db.patients.length;
      return out;
    },

    audit(actor, limit) {
      guard(actor, 'audit.view');
      return db.audit.slice(0, limit || 60);
    },

    resetDemo(actor) {
      guard(actor, 'demo.reset');
      db = seedPasswords(H.seed());
      save();
      return db;
    }
  };

  H.api = api;
  H.store = { load, save, get, onChange };
})();

/* ===== ui.js ===== */
/* صحتك أمانة — أدوات الواجهة */
(function () {
  const H = (window.HMS = window.HMS || {});
  const A = () => H.api;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = (sel, root) => (root || document).querySelector(sel);
  const els = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  const badgeTone = {
    booked: 'info', checked_in: 'warn', in_consult: 'accent', completed: 'ok', cancelled: 'muted', no_show: 'bad',
    ordered: 'info', collected: 'warn', resulted: 'accent', approved: 'ok', in_progress: 'warn', reported: 'accent',
    paid: 'ok', partial: 'warn', unpaid: 'bad'
  };

  function badge(text, tone) {
    return '<span class="badge badge-' + (tone || 'muted') + '">' + esc(text) + '</span>';
  }
  function statusBadge(status, label) {
    return badge(label || A().apptStatusLabel(status), badgeTone[status] || 'muted');
  }

  function stat(label, value, hint, tone) {
    return '<div class="stat' + (tone ? ' stat-' + tone : '') + '">' +
      '<div class="stat-label">' + esc(label) + '</div>' +
      '<div class="stat-value">' + esc(value) + '</div>' +
      (hint ? '<div class="stat-hint">' + esc(hint) + '</div>' : '') +
      '</div>';
  }

  function card(title, body, actions, cls) {
    return '<section class="card ' + (cls || '') + '">' +
      (title ? '<header class="card-head"><h2>' + esc(title) + '</h2>' + (actions || '') + '</header>' : '') +
      '<div class="card-body">' + body + '</div></section>';
  }

  function table(cols, rows, emptyText) {
    const body = Array.isArray(rows) ? rows.join('') : String(rows || '');
    if (!body.trim()) return '<div class="empty">' + esc(emptyText || 'مفيش بيانات للعرض') + '</div>';
    return '<div class="table-wrap"><table class="table"><thead><tr>' +
      cols.map((c) => '<th>' + esc(c) + '</th>').join('') +
      '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  function field(label, control, hint) {
    return '<label class="field"><span class="field-label">' + esc(label) + '</span>' + control +
      (hint ? '<span class="field-hint">' + esc(hint) + '</span>' : '') + '</label>';
  }

  function input(name, value, attrs) {
    return '<input class="input" name="' + esc(name) + '" value="' + esc(value == null ? '' : value) + '" ' + (attrs || '') + '>';
  }
  function select(name, options, value) {
    return '<select class="input" name="' + esc(name) + '">' + options.map((o) => {
      const v = typeof o === 'string' ? o : o.value;
      const t = typeof o === 'string' ? o : o.label;
      return '<option value="' + esc(v) + '"' + (String(v) === String(value) ? ' selected' : '') + '>' + esc(t) + '</option>';
    }).join('') + '</select>';
  }
  function textarea(name, value, attrs) {
    return '<textarea class="input" name="' + esc(name) + '" ' + (attrs || '') + '>' + esc(value || '') + '</textarea>';
  }

  function modal(title, body, footer, size) {
    return '<div class="modal-backdrop" data-action="close-modal">' +
      '<div class="modal ' + (size || '') + '" role="dialog" aria-label="' + esc(title) + '" data-stop="1">' +
      '<header class="modal-head"><h2>' + esc(title) + '</h2><button class="icon-btn" data-action="close-modal" aria-label="إغلاق">✕</button></header>' +
      '<div class="modal-body">' + body + '</div>' +
      (footer ? '<footer class="modal-foot">' + footer + '</footer>' : '') +
      '</div></div>';
  }

  function toast(message, tone) {
    const host = el('#toast-host');
    if (!host) return;
    const node = document.createElement('div');
    node.className = 'toast toast-' + (tone || 'ok');
    node.textContent = message;
    host.appendChild(node);
    setTimeout(() => { node.classList.add('out'); }, 2600);
    setTimeout(() => { node.remove(); }, 3200);
  }

  function printDoc(title, bodyHtml) {
    const host = el('#print-area');
    host.innerHTML = '<div class="print-doc"><div class="print-head">' +
      '<div><div class="print-brand">مستشفى صحتك أمانة</div><div class="print-sub">رعاية متكاملة على مدار الساعة — 086 200 0000</div></div>' +
      '<div class="print-title">' + esc(title) + '</div></div>' + bodyHtml +
      '<div class="print-foot">' + esc(H.store.get().settings.receiptFooter) + '</div></div>';
    document.body.classList.add('printing');
    window.print();
    setTimeout(() => { document.body.classList.remove('printing'); }, 400);
  }

  function download(filename, text) {
    const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function formData(form) {
    const out = {};
    new FormData(form).forEach((v, k) => { out[k] = typeof v === 'string' ? v.trim() : v; });
    return out;
  }

  H.ui = { esc, el, els, badge, statusBadge, stat, card, table, field, input, select, textarea, modal, toast, printDoc, download, formData, badgeTone };
})();

/* ===== site.js ===== */
/* صحتك أمانة — الموقع التعريفي (الواجهة العامة) */
(function () {
  const H = (window.HMS = window.HMS || {});
  const U = () => H.ui;
  const A = () => H.api;
  const esc = (s) => U().esc(s);

  const NAV = [
    { href: '#/', label: 'الرئيسية' },
    { href: '#/departments', label: 'الأقسام' },
    { href: '#/doctors', label: 'الأطباء' },
    { href: '#/book', label: 'احجز موعد' },
    { href: '#/about', label: 'عن الديمو' }
  ];

  function brandBar() {
    const h = H.store.get().hospital;
    return '<div class="brand">' +
      '<a class="brand-link" href="#/"><span class="brand-mark">✚</span><span><span class="brand-name">' + esc(h.name) + '</span><span class="brand-sub">' + esc(h.tagline) + '</span></span></a>' +
      '<div class="brand-phone"><span>خط ساخن</span><b>' + esc(h.hotline) + '</b></div>' +
      '</div>';
  }

  function nav(route) {
    return '<nav class="site-nav" aria-label="التنقل">' + NAV.map((n) =>
      '<a href="' + n.href + '"' + (route === n.href ? ' aria-current="page"' : '') + '>' + esc(n.label) + '</a>'
    ).join('') + '<a href="#/system" class="site-nav-app">النظام</a></nav>';
  }

  function layout(route, inner) {
    return '<div class="site">' + brandBar() + nav(route) + '<main class="site-main">' + inner + '</main>' + siteFooter() + '</div>';
  }

  function siteFooter() {
    const h = H.store.get().hospital;
    return '<footer class="site-footer"><div><b>' + esc(h.name) + '</b><span>' + esc(h.address) + '</span></div>' +
      '<div><span>خط ساخن ' + esc(h.hotline) + '</span><span>واتساب ' + esc(h.whatsapp) + '</span></div>' +
      '<div class="fine">الديمو ده تجريبي: الأرقام والأسماء والمواعيد تجريبية، والبيانات بتتحفظ على جهازك فقط.</div></footer>';
  }

  function home() {
    const db = H.store.get();
    const openCount = db.services.filter((s) => s.open24).length;
    const clinics = db.clinics.map((c) => {
      const docs = db.doctors.filter((d) => d.clinicId === c.id).length;
      return '<a class="clinic-card" href="#/doctors?clinic=' + esc(c.id) + '">' +
        '<div class="clinic-name">' + esc(c.name) + '</div>' +
        '<div class="clinic-note">' + esc(c.note) + '</div>' +
        '<div class="clinic-meta"><span>' + docs + ' أطباء</span><span>كشف ' + A().money(c.fee) + '</span></div>' +
        '</a>';
    }).join('');

    return layout('#/',
      '<section class="hero">' +
      '<div class="hero-copy">' +
      '<div class="eyebrow">مستشفى صحتك أمانة</div>' +
      '<h1 class="hero-title">رعايتك في أي وقت، وملفك الطبي في مكان واحد</h1>' +
      '<p class="hero-sub">ثماني عيادات تخصصية، استقبال داخلي وأنف وأذن ٢٤ ساعة، ومعمل وأشعة يعملان طول اليوم. احجز أونلاين أو من الاستقبال، وتابع كل تحاليلك ونتايجك من مكان واحد.</p>' +
      '<div class="hero-actions"><a class="btn btn-primary" href="#/book">احجز موعد عيادة</a><a class="btn btn-ghost" href="#/system">دخول نظام المستشفى</a></div>' +
      '<p class="hero-note">' + db.patients.length + ' ملف مريض مسجل · ' + openCount + ' خدمة تعمل ٢٤ ساعة · خط ساخن ' + esc(db.hospital.hotline) + '</p>' +
      '</div>' +
      '<aside class="hero-panel">' +
      '<div class="panel-title">مفتوح الآن</div>' +
      '<ul class="hours">' + db.services.map((s) => '<li><span>' + esc(s.name) + '</span><b>٢٤ ساعة</b></li>').join('') + '</ul>' +
      '<div class="panel-foot">' + esc(A().arDate(A().todayISO())) + '</div>' +
      '</aside>' +
      '</section>' +
      '<figure class="hero-figure"><img src="./hero.jpg" alt="رسم توضيحي لاستقبال المستشفى" /><figcaption>صورة توضيحية للاستقبال، مش صورة حقيقية للمكان.</figcaption></figure>' +
      '<section class="section"><div class="section-head"><h2>العيادات التخصصية</h2><a class="link" href="#/doctors">كل الأطباء</a></div>' +
      '<div class="clinic-grid">' + clinics + '</div></section>' +
      '<section class="section"><div class="section-head"><h2>خدمات لا تتوقف</h2></div>' +
      '<div class="service-grid">' + db.services.map((s) => '<div class="service-card"><h3>' + esc(s.name) + '</h3><p>' + esc(s.note) + '</p><span class="tag">٢٤ ساعة</span></div>').join('') + '</div></section>'
    );
  }

  function departments() {
    const db = H.store.get();
    return layout('#/departments',
      '<section class="section"><div class="section-head"><h2>الأقسام والعيادات</h2></div>' +
      '<div class="clinic-grid">' + db.clinics.map((c) => {
        const docs = db.doctors.filter((d) => d.clinicId === c.id);
        return '<div class="clinic-card static"><div class="clinic-name">' + esc(c.name) + '</div>' +
          '<div class="clinic-note">' + esc(c.note) + '</div>' +
          '<ul class="mini-list">' + docs.map((d) => '<li>' + esc(d.name) + ' <span>' + esc(d.slots.length + ' ميعاد يوميًا') + '</span></li>').join('') + '</ul>' +
          '<div class="clinic-meta"><span>كشف ' + A().money(c.fee) + '</span><a class="link" href="#/book?clinic=' + esc(c.id) + '">احجز</a></div></div>';
      }).join('') + '</div></section>' +
      '<section class="section"><div class="section-head"><h2>استقبال ٢٤ ساعة</h2></div>' +
      '<div class="service-grid">' + db.services.filter((s) => s.kind === 'reception').map((s) =>
        '<div class="service-card"><h3>' + esc(s.name) + '</h3><p>' + esc(s.note) + '</p><span class="tag">طوال الأسبوع</span></div>').join('') + '</div></section>'
    );
  }

  function doctors(route) {
    const db = H.store.get();
    const q = route.split('?')[1] || '';
    const clinicId = new URLSearchParams(q).get('clinic');
    const list = db.doctors.filter((d) => !clinicId || d.clinicId === clinicId);
    return layout('#/doctors',
      '<section class="section"><div class="section-head"><h2>الأطباء</h2>' +
      '<div class="chips">' + ['<a class="chip' + (!clinicId ? ' on' : '') + '" href="#/doctors">الكل</a>'].concat(
        db.clinics.map((c) => '<a class="chip' + (clinicId === c.id ? ' on' : '') + '" href="#/doctors?clinic=' + esc(c.id) + '">' + esc(c.name) + '</a>')
      ).join('') + '</div></div>' +
      '<div class="doctor-grid">' + list.map((d) => {
        const c = db.clinics.find((x) => x.id === d.clinicId);
        return '<article class="doctor-card"><div class="doctor-avatar">' + esc(d.name.replace('د. ', '').slice(0, 1)) + '</div>' +
          '<div class="doctor-body"><h3>' + esc(d.name) + '</h3><div class="doctor-title">' + esc(d.title) + ' — ' + esc(c ? c.name : '') + '</div>' +
          '<div class="doctor-meta"><span>الكشف ' + A().money(d.fee) + '</span><span>' + esc(d.room) + '</span><span>' + d.slots.length + ' ميعاد</span></div>' +
          '<a class="btn btn-small" href="#/book?doctor=' + esc(d.id) + '">احجز مع الطبيب</a></div></article>';
      }).join('') + '</div></section>'
    );
  }

  function about() {
    return layout('#/about',
      '<section class="section prose">' +
      '<h2>عن الديمو</h2>' +
      '<p>ده ديمو شغال لنظام إدارة مستشفى صحتك أمانة: موقع للحجز أونلاين + نظام داخلي بصلاحيات لكل فئة. البيانات تجريبية بالكامل وبتتحفظ في متصفحك بس.</p>' +
      '<h3>حسابات التجربة</h3>' +
      '<div class="account-grid">' + Object.keys(A().ROLES).map((r) => {
        const u = H.store.get().users.find((x) => x.role === r);
        return '<div class="account-card"><b>' + esc(A().ROLES[r].label) + '</b><code>' + esc(u.username) + ' / ' + esc(u.demoPassword) + '</code><span>' + esc(A().ROLES[r].summary) + '</span></div>';
      }).join('') + '</div>' +
      '<h3>إيه اللي متعمد إنه مش موجود</h3>' +
      '<ul class="bullets"><li>مفيش سيرفر ولا قاعدة بيانات حقيقية، والبيانات كلها على الجهاز اللي بيفتح الديمو.</li>' +
      '<li>تسجيل الدخول تجريبي، وكلمات السر ظاهرة في صفحة الدخول.</li>' +
      '<li>مفيش دفع أونلاين ولا رسائل SMS/واتساب ولا ربط بجهات خارجية.</li>' +
      '<li>الصورة صورة توضيحية، مش صورة حقيقية للمكان.</li></ul>' +
      '</section>'
    );
  }

  function book(route) {
    const db = H.store.get();
    const params = new URLSearchParams(route.split('?')[1] || '');
    const st = H.state.booking;
    if (params.get('doctor') && !st.doctorId) {
      const d = db.doctors.find((x) => x.id === params.get('doctor'));
      if (d) { st.doctorId = d.id; st.clinicId = d.clinicId; }
    }
    if (params.get('clinic') && !st.clinicId) st.clinicId = params.get('clinic');

    if (H.state.bookingDone) {
      const b = H.state.bookingDone;
      return layout('#/book',
        '<section class="section done-card">' +
        '<div class="done-mark">✓</div><h2>تم الحجز</h2>' +
        '<p class="done-code">كود الحجز <b>' + esc(b.code) + '</b></p>' +
        '<dl class="done-list"><div><dt>الطبيب</dt><dd>' + esc(b.doctor) + '</dd></div>' +
        '<div><dt>الميعاد</dt><dd>' + esc(A().arDate(b.date)) + ' — ' + esc(b.time) + '</dd></div>' +
        '<div><dt>الاسم</dt><dd>' + esc(b.name) + '</dd></div>' +
        '<div><dt>العيادة</dt><dd>' + esc(b.clinic) + '</dd></div></dl>' +
        '<p class="fine">الحجز ظهر في نظام المستشفى، والاستقبال يقدر يشوفه. الحجز هنا مش بيلزم المستشفى بأي موعد حقيقي.</p>' +
        '<div class="done-actions"><button class="btn btn-primary" data-action="book-again">احجز موعد تاني</button>' +
        '<a class="btn btn-ghost" href="#/system">شوفه في النظام</a></div></section>'
      );
    }

    const clinicOpts = [{ value: '', label: 'اختار التخصص' }].concat(db.clinics.map((c) => ({ value: c.id, label: c.name })));
    const docs = db.doctors.filter((d) => !st.clinicId || d.clinicId === st.clinicId);
    const docOpts = [{ value: '', label: st.clinicId ? 'اختار الطبيب' : 'اختار التخصص الأول' }].concat(docs.map((d) => ({ value: d.id, label: d.name + ' — ' + A().money(d.fee) })));
    const doctor = db.doctors.find((d) => d.id === st.doctorId);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    const dayList = days.map((d) => {
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      return { value: key, label: A().arDate(key) };
    });
    const slots = doctor ? doctor.slots.filter((s) => !db.appointments.some((a) => a.doctorId === doctor.id && a.date === st.date && a.time === s && a.status !== 'cancelled')) : [];

    return layout('#/book',
      '<section class="section"><div class="section-head"><h2>احجز موعد في دقيقة</h2></div>' +
      '<p class="lead">اختار التخصص والطبيب والميعاد، والحجز يظهر فورًا في نظام المستشفى.</p>' +
      '<form class="booking-form card" data-form="book">' +
      '<div class="card-body">' +
      '<div class="grid-2">' +
      U().field('التخصص', U().select('clinicId', clinicOpts, st.clinicId), 'كل العيادات بتفتح يوميًا') +
      U().field('الطبيب', U().select('doctorId', docOpts, st.doctorId)) +
      U().field('اليوم', U().select('date', dayList, st.date)) +
      '</div>' +
      '<div class="slots"><div class="field-label">الميعاد</div>' +
      (doctor ? (slots.length ? '<div class="slot-grid">' + slots.map((s) =>
        '<button type="button" class="slot' + (st.time === s ? ' on' : '') + '" data-action="pick-slot" data-time="' + esc(s) + '">' + esc(s) + '</button>'
      ).join('') + '</div>' : '<p class="fine">كل مواعيد اليوم ده محجوزة — اختار يوم تاني.</p>') : '<p class="fine">اختار الطبيب الأول عشان تشوف المواعيد المتاحة.</p>') +
      '</div>' +
      '<div class="grid-2">' +
      U().field('الاسم بالكامل', U().input('name', st.name, 'required autocomplete="name"')) +
      U().field('رقم الموبايل', U().input('phone', st.phone, 'required inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx"')) +
      '</div>' +
      U().field('الشكوى (اختياري)', U().textarea('complaint', st.complaint, 'rows="2"')) +
      '<div class="form-actions"><button class="btn btn-primary" type="submit">تأكيد الحجز</button>' +
      '<span class="fine">البيانات بتتحفظ على جهازك فقط.</span></div>' +
      '</div></form></section>' +
      '<aside class="note-card"><b>قبل ما تحجز</b><ul class="bullets"><li>الحجز أونلاين متاح للعيادات من ٩ صباحًا لـ ٨ مساءً.</li><li>حالات الطوارئ: استقبال باطنة أو أنف وأذن ٢٤ ساعة بدون حجز.</li><li>التحاليل والأشعة محتاجة طلب من الطبيب.</li></ul></aside>'
    );
  }

  H.site = { home, departments, doctors, about, book, layout, brandBar, nav };
})();

/* ===== views1.js ===== */
/* صحتك أمانة — شاشات النظام (١): الدخول، الهيكل، اللوحة، المواعيد، المرضى */
(function () {
  const H = (window.HMS = window.HMS || {});
  const U = () => H.ui;
  const A = () => H.api;
  const esc = (s) => U().esc(s);

  const NAV = [
    { id: 'dashboard', label: 'لوحة المؤشرات', href: '#/system', cap: 'dashboard.view' },
    { id: 'appointments', label: 'المواعيد', href: '#/system/appointments', cap: 'appointment.view' },
    { id: 'patients', label: 'المرضى', href: '#/system/patients', cap: 'patient.view' },
    { id: 'lab', label: 'المعمل', href: '#/system/lab', cap: 'lab.work' },
    { id: 'rad', label: 'الأشعة', href: '#/system/rad', cap: 'rad.work' },
    { id: 'invoices', label: 'الفواتير', href: '#/system/invoices', cap: 'invoice.view' },
    { id: 'reports', label: 'التقارير', href: '#/system/reports', cap: 'report.view' },
    { id: 'staff', label: 'الموظفين', href: '#/system/staff', cap: 'staff.manage' },
    { id: 'permissions', label: 'الصلاحيات', href: '#/system/permissions', cap: null },
    { id: 'settings', label: 'الإعدادات', href: '#/system/settings', cap: 'settings.manage' }
  ];

  function loginView() {
    const db = H.store.get();
    const accounts = db.users.map((u) => ({ u, role: A().ROLES[u.role] }));
    return '<div class="login-wrap"><div class="login-card">' +
      '<div class="login-head"><span class="brand-mark">✚</span><div><h1>نظام إدارة المستشفى</h1><p>صحتك أمانة — سجّل دخول بحسابك. كل فئة ليها صلاحيات مختلفة.</p></div></div>' +
      '<form class="login-form" data-form="login">' +
      U().field('اسم المستخدم', U().input('username', '', 'autocomplete="username" required')) +
      U().field('الرقم السري', U().input('password', '', 'type="password" autocomplete="current-password" required')) +
      (H.state.loginError ? '<div class="alert alert-bad">' + esc(H.state.loginError) + '</div>' : '') +
      '<button class="btn btn-primary btn-block" type="submit">دخول</button>' +
      '</form>' +
      '<div class="login-demo"><div class="login-demo-title">حسابات التجربة (اضغط تملأ البيانات)</div>' +
      accounts.map((a) => '<button class="demo-row" data-action="demo-login" data-user="' + esc(a.u.username) + '" data-pass="' + esc(a.u.demoPassword) + '">' +
        '<span class="demo-role">' + esc(a.role.label) + '</span>' +
        '<span class="demo-user"><code>' + esc(a.u.username) + ' / ' + esc(a.u.demoPassword) + '</code>' + esc(a.u.name) + '</span>' +
        '<span class="demo-go">›</span></button>').join('') +
      '</div>' +
      '<p class="fine">الحسابات دي للتجربة بس، ومفيش قاعدة مستخدمين حقيقية ولا تشفير — متستخدمهاش في أي حاجة حقيقية.</p>' +
      '<a class="link" href="#/">← رجوع للموقع</a>' +
      '</div></div>';
  }

  function navItems(role) {
    return NAV.filter((n) => !n.cap || A().can(role, n.cap));
  }

  function shell(route, viewId, title, subtitle, actions, content) {
    const s = H.state.session;
    const items = navItems(s.role);
    return '<div class="app">' +
      '<aside class="sidebar">' +
      '<div class="sidebar-brand"><span class="brand-mark">✚</span><div><b>صحتك أمانة</b><span>نظام الإدارة</span></div></div>' +
      '<button class="icon-btn nav-toggle" data-action="toggle-nav" aria-label="القائمة">☰</button>' +
      '<nav class="side-nav">' + items.map((n) =>
        '<a href="' + n.href + '" class="' + (viewId === n.id ? 'on' : '') + '">' + esc(n.label) + '</a>'
      ).join('') + '</nav>' +
      '<div class="sidebar-foot"><a class="side-link" href="#/">الموقع التعريفي ↗</a>' +
      '<div class="user-chip"><div class="user-avatar">' + esc(s.name.replace(/^(د\.|أ\.)\s*/, '').slice(0, 1)) + '</div>' +
      '<div class="user-meta"><b>' + esc(s.name) + '</b><span>' + esc(A().ROLES[s.role].label) + '</span></div>' +
      '<button class="icon-btn" data-action="logout" title="خروج">⏻</button></div></div>' +
      '</aside>' +
      '<div class="app-main">' +
      '<header class="app-bar"><div><h1>' + esc(title) + '</h1>' + (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') + '</div>' +
      '<div class="app-actions">' + (actions || '') + '</div></header>' +
      '<main class="app-content">' + content + '</main>' +
      '</div></div>';
  }

  function dashboard() {
    const s = H.state.session;
    const d = A().dashboard(s);
    const cards = [U().stat('مواعيد اليوم', d.todayCount, d.waiting + ' محجوز · ' + d.checkedIn + ' وصل')];
    if (A().can(s.role, 'appointment.start')) cards.push(U().stat('في انتظار الكشف', d.checkedIn, 'مرضى الاستقبال'));
    else cards.push(U().stat('خلصوا اليوم', d.completed, 'كشف مكتمل'));
    cards.push(U().stat('طلبات معمل مفتوحة', d.labPending, d.labReady ? d.labReady + ' نتيجة جاهزة للاعتماد' : 'لا يوجد'));
    cards.push(U().stat('طلبات أشعة مفتوحة', d.radPending, d.radReady ? d.radReady + ' تقرير جاهز للاعتماد' : 'لا يوجد'));
    if (d.collectedToday !== undefined) cards.push(U().stat('تحصيل اليوم', A().money(d.collectedToday), 'متأخر ' + A().money(d.dueTotal), 'money'));
    if (d.patientCount !== undefined) cards.push(U().stat('ملفات المرضى', d.patientCount, 'ملف مسجل'));

    const queueRows = (d.queue || []).map((a) =>
      '<tr><td><b>' + esc(a.time) + '</b></td><td>' + esc(a.patient ? a.patient.name : '—') + '</td>' +
      '<td>' + esc(a.doctor ? a.doctor.name : '') + '<span class="muted"> · ' + esc(a.clinic ? a.clinic.name : '') + '</span></td>' +
      '<td>' + U().statusBadge(a.status) + '</td>' +
      '<td class="row-actions">' + (A().can(s.role, 'appointment.start') && a.status === 'checked_in' ? '<button class="btn btn-small" data-action="appt-status" data-id="' + esc(a.id) + '" data-status="in_consult">بدء الكشف</button>' : '') +
      (A().can(s.role, 'appointment.complete') && a.status === 'in_consult' ? '<button class="btn btn-small btn-primary" data-action="open-visit" data-id="' + esc(a.id) + '">إنهاء وروشتة</button>' : '') +
      '</td></tr>').join('');

    const mineRows = (d.myAppointments || []).map((a) =>
      '<tr><td><b>' + esc(a.time) + '</b></td><td>' + esc(a.patient ? a.patient.name : '') + '</td><td>' + esc(a.complaint || '—') + '</td>' +
      '<td>' + U().statusBadge(a.status) + '</td><td class="row-actions">' +
      (A().can(s.role, 'appointment.start') && a.status === 'checked_in' ? '<button class="btn btn-small" data-action="appt-status" data-id="' + esc(a.id) + '" data-status="in_consult">بدء الكشف</button>' : '') +
      (A().can(s.role, 'appointment.complete') && a.status === 'in_consult' ? '<button class="btn btn-small btn-primary" data-action="open-visit" data-id="' + esc(a.id) + '">إنهاء وروشتة</button>' : '') +
      '</td></tr>').join('');

    const intro = A().ROLES[s.role].summary;

    return shell('#/system', 'dashboard', 'لوحة المؤشرات', A().arDate(A().todayISO()) + ' — ' + intro, '', 
      '<div class="stats">' + cards.join('') + '</div>' +
      U().card('طابور اليوم', U().table(['الميعاد', 'المريض', 'الطبيب', 'الحالة', ''], queueRows, 'مفيش حد في الطابور دلوقتي')) +
      (s.role === 'doctor' && d.myAppointments && d.myAppointments.length ? U().card('مواعيدي القادمة', U().table(['الميعاد', 'المريض', 'الشكوى', 'الحالة', ''], mineRows)) : '')
    );
  }

  function appointments() {
    const s = H.state.session;
    const f = H.state.filters;
    const rows = A().appointments(s, { date: f.date || A().todayISO(), status: f.status || '' });
    const dateOpts = [];
    for (let i = -1; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      dateOpts.push({ value: key, label: A().arDate(key) });
    }
    const body = rows.map((a) => {
      const acts = [];
      if (A().can(s.role, 'appointment.checkin') && a.status === 'booked') acts.push('<button class="btn btn-small" data-action="appt-status" data-id="' + esc(a.id) + '" data-status="checked_in">تسجيل وصول</button>');
      if (A().can(s.role, 'appointment.start') && a.status === 'checked_in') acts.push('<button class="btn btn-small" data-action="appt-status" data-id="' + esc(a.id) + '" data-status="in_consult">بدء الكشف</button>');
      if (A().can(s.role, 'appointment.complete') && a.status === 'in_consult') acts.push('<button class="btn btn-small btn-primary" data-action="open-visit" data-id="' + esc(a.id) + '">إنهاء وروشتة</button>');
      if (A().can(s.role, 'appointment.cancel') && (a.status === 'booked' || a.status === 'checked_in')) acts.push('<button class="btn btn-small btn-danger" data-action="appt-status" data-id="' + esc(a.id) + '" data-status="cancelled">إلغاء</button>');
      acts.push('<button class="btn btn-small btn-ghost" data-action="open-patient" data-id="' + esc(a.patientId) + '">الملف</button>');
      return '<tr><td><b>' + esc(a.time) + '</b><div class="muted">' + esc(A().arShort(a.date)) + '</div></td>' +
        '<td>' + esc(a.patient ? a.patient.name : '—') + '<div class="muted">' + esc(a.patient ? a.patient.phone : '') + '</div></td>' +
        '<td>' + esc(a.doctor ? a.doctor.name : '') + '<div class="muted">' + esc(a.clinic ? a.clinic.name : '') + '</div></td>' +
        '<td>' + esc(a.complaint || '—') + '</td>' +
        '<td>' + U().statusBadge(a.status) + (a.source === 'online' ? ' <span class="badge badge-muted">أونلاين</span>' : '') + '</td>' +
        '<td class="row-actions">' + acts.join('') + '</td></tr>';
    }).join('');

    const actions = (A().can(s.role, 'appointment.create') ? '<button class="btn btn-primary" data-action="open-book">حجز موعد</button>' : '');
    return shell('#/system/appointments', 'appointments', 'المواعيد', 'كل مواعيد اليوم بحالتها، ومن هنا بتتسجل زيارة المريض.', actions,
      '<form class="toolbar" data-form="appt-filter">' +
      U().select('date', dateOpts, f.date || A().todayISO()) +
      U().select('status', [{ value: '', label: 'كل الحالات' }, { value: 'booked', label: 'محجوز' }, { value: 'checked_in', label: 'وصل' }, { value: 'in_consult', label: 'في الكشف' }, { value: 'completed', label: 'خلص' }, { value: 'cancelled', label: 'ملغي' }, { value: 'no_show', label: 'ماجاش' }], f.status || '') +
      '<button class="btn btn-ghost" type="submit">تطبيق</button></form>' +
      U().card('', U().table(['الميعاد', 'المريض', 'الطبيب', 'الشكوى', 'الحالة', ''], body, 'مفيش مواعيد في اليوم ده'))
    );
  }

  function patients() {
    const s = H.state.session;
    const q = H.state.filters.q || '';
    const rows = A().patients(s, q).map((p) =>
      '<tr><td><b>' + esc(p.name) + '</b><div class="muted">' + esc(p.code) + '</div></td>' +
      '<td>' + esc(p.phone || '—') + '</td><td>' + esc(p.age || '—') + '</td><td>' + esc(p.gender === 'female' ? 'أنثى' : 'ذكر') + '</td>' +
      '<td>' + esc(p.chronic || '—') + '</td>' +
      '<td class="row-actions"><button class="btn btn-small" data-action="open-patient" data-id="' + esc(p.id) + '">فتح الملف</button></td></tr>').join('');
    const actions = A().can(s.role, 'patient.create') ? '<button class="btn btn-primary" data-action="open-new-patient">مريض جديد</button>' : '';
    return shell('#/system/patients', 'patients', 'المرضى', 'بحث بالاسم أو الموبايل أو كود الملف.', actions,
      '<form class="toolbar" data-form="patient-search">' + U().input('q', q, 'placeholder="ابحث باسم المريض أو رقم الموبايل"') +
      '<button class="btn btn-ghost" type="submit">بحث</button></form>' +
      U().card('', U().table(['المريض', 'الموبايل', 'السن', 'النوع', 'أمراض مزمنة', ''], rows, 'مفيش نتايج'))
    );
  }

  function patientFile(id) {
    const s = H.state.session;
    const file = A().patientFile(s, id);
    const p = file.patient;
    const tab = H.state.tab || 'visits';
    const tabs = [
      { id: 'visits', label: 'الزيارات (' + file.visits.length + ')' },
      { id: 'labs', label: 'التحاليل (' + file.labs.length + ')' },
      { id: 'rads', label: 'الأشعة (' + file.rads.length + ')' },
      { id: 'appts', label: 'المواعيد (' + file.appointments.length + ')' }
    ];
    if (A().can(s.role, 'invoice.view')) tabs.push({ id: 'invoices', label: 'الفواتير (' + file.invoices.length + ')' });

    let tabBody = '';
    if (tab === 'visits') {
      tabBody = file.visits.length ? file.visits.map((v) => {
        const doc = H.store.get().doctors.find((d) => d.id === v.doctorId);
        return '<article class="visit-card"><header><b>' + esc(A().arDate(v.date)) + ' — ' + esc(v.time || '') + '</b>' +
          '<span class="muted">' + esc(doc ? doc.name : '') + '</span>' +
          '<button class="btn btn-small btn-ghost" data-action="print-visit" data-id="' + esc(v.id) + '">طباعة الروشتة</button></header>' +
          '<div class="visit-grid"><div><span class="k">الشكوى</span><p>' + esc(v.complaint || '—') + '</p></div>' +
          '<div><span class="k">التشخيص</span><p>' + esc(v.diagnosis || '—') + '</p></div>' +
          '<div><span class="k">العلامات الحيوية</span><p>' + esc('ضغط ' + ((v.vitals || {}).bp || '—') + ' · نبض ' + ((v.vitals || {}).pulse || '—') + ' · حرارة ' + ((v.vitals || {}).temp || '—')) + '</p></div></div>' +
          ((v.prescription || []).length ? '<ul class="rx">' + v.prescription.map((r) => '<li><b>' + esc(r.drug) + '</b> — ' + esc(r.dose) + ' · ' + esc(r.duration) + (r.note ? ' <span class="muted">(' + esc(r.note) + ')</span>' : '') + '</li>').join('') + '</ul>' : '') +
          (v.notes ? '<p class="muted">' + esc(v.notes) + '</p>' : '') + '</article>';
      }).join('') : '<div class="empty">مفيش زيارات مسجلة</div>';
    } else if (tab === 'labs') {
      tabBody = U().table(['التحليل', 'الحالة', 'الطلب', 'النتيجة', ''], file.labs.map((o) =>
        '<tr><td>' + esc(o.testName) + '</td><td>' + U().statusBadge(o.status, { ordered: 'مطلوب', collected: 'عينة', resulted: 'نتيجة', approved: 'معتمد' }[o.status] || o.status) + '</td>' +
        '<td>' + esc(A().arShort((o.orderedAt || '').slice(0, 10))) + '</td>' +
        '<td>' + (o.result ? esc(o.result.values.map((v) => v.name + ': ' + v.value + ' ' + (v.unit || '')).join(' · ')) : '—') + '</td>' +
        '<td class="row-actions">' + (o.status === 'approved' ? '<button class="btn btn-small btn-ghost" data-action="print-lab" data-id="' + esc(o.id) + '">طباعة</button>' : '') + '</td></tr>').join(''), 'مفيش تحاليل');
    } else if (tab === 'rads') {
      tabBody = U().table(['الأشعة', 'الحالة', 'التاريخ', 'التقرير', ''], file.rads.map((o) =>
        '<tr><td>' + esc(o.studyName) + '</td><td>' + U().statusBadge(o.status, { ordered: 'مطلوب', in_progress: 'جاري', reported: 'تقرير', approved: 'معتمد' }[o.status] || o.status) + '</td>' +
        '<td>' + esc(A().arShort((o.orderedAt || '').slice(0, 10))) + '</td>' +
        '<td>' + esc(o.report ? o.report.impression : '—') + '</td>' +
        '<td class="row-actions">' + (o.report ? '<button class="btn btn-small btn-ghost" data-action="print-rad" data-id="' + esc(o.id) + '">طباعة</button>' : '') + '</td></tr>').join(''), 'مفيش أشعة');
    } else if (tab === 'appts') {
      tabBody = U().table(['التاريخ', 'الميعاد', 'الطبيب', 'الحالة'], file.appointments.map((a) => {
        const doc = H.store.get().doctors.find((d) => d.id === a.doctorId);
        return '<tr><td>' + esc(A().arDate(a.date)) + '</td><td>' + esc(a.time) + '</td><td>' + esc(doc ? doc.name : '') + '</td><td>' + U().statusBadge(a.status) + '</td></tr>';
      }).join(''), 'مفيش مواعيد');
    } else {
      tabBody = U().table(['الفاتورة', 'الإجمالي', 'المدفوع', 'الحالة', ''], file.invoices.map((i) => {
        const t = A().invoiceTotals(i);
        return '<tr><td>' + esc(i.id.slice(-6).toUpperCase()) + '</td><td>' + A().money(t.total) + '</td><td>' + A().money(t.paid) + '</td>' +
          '<td>' + U().statusBadge(t.status, { paid: 'مدفوع', partial: 'جزئي', unpaid: 'غير مدفوع' }[t.status]) + '</td>' +
          '<td class="row-actions"><button class="btn btn-small btn-ghost" data-action="print-invoice" data-id="' + esc(i.id) + '">طباعة</button></td></tr>';
      }).join(''), 'مفيش فواتير');
    }

    return shell('#/system/patients', 'patients', p.name, p.code + ' · ' + (p.phone || 'بدون رقم') + ' · ' + (p.age || '—') + ' سنة',
      '<button class="btn btn-ghost" data-action="back-patients">← كل المرضى</button>',
      '<div class="patient-head">' +
      '<div class="patient-facts">' +
      '<div><span class="k">فصيلة الدم</span><b>' + esc(p.blood || '—') + '</b></div>' +
      '<div><span class="k">حساسية</span><b>' + esc(p.allergies || 'لا يوجد') + '</b></div>' +
      '<div><span class="k">أمراض مزمنة</span><b>' + esc(p.chronic || 'لا يوجد') + '</b></div>' +
      '<div><span class="k">العنوان</span><b>' + esc(p.address || '—') + '</b></div>' +
      '</div></div>' +
      '<div class="tabs">' + tabs.map((t) => '<button class="tab' + (tab === t.id ? ' on' : '') + '" data-action="patient-tab" data-tab="' + t.id + '">' + esc(t.label) + '</button>').join('') + '</div>' +
      U().card('', tabBody)
    );
  }

  H.views1 = { loginView, shell, dashboard, appointments, patients, patientFile, navItems, NAV };
})();

/* ===== views2.js ===== */
/* صحتك أمانة — شاشات النظام (٢): المعمل، الأشعة، الفواتير، التقارير، الموظفين، الإعدادات، الصلاحيات */
(function () {
  const H = (window.HMS = window.HMS || {});
  const U = () => H.ui;
  const A = () => H.api;
  const esc = (s) => U().esc(s);
  const S = (...a) => H.views1.shell(...a);

  const LAB_STATUS = { ordered: 'مطلوب', collected: 'عينة مستلمة', resulted: 'نتيجة جاهزة', approved: 'معتمد' };
  const RAD_STATUS = { ordered: 'مطلوب', in_progress: 'جاري التصوير', reported: 'تقرير جاهز', approved: 'معتمد' };

  function lab() {
    const s = H.state.session;
    const rows = A().labOrders(s, {});
    const acts = (o) => {
      const out = [];
      if (o.status === 'ordered' && A().can(s.role, 'lab.work')) out.push('<button class="btn btn-small" data-action="lab-collect" data-id="' + esc(o.id) + '">استلام عينة</button>');
      if ((o.status === 'collected' || o.status === 'resulted') && A().can(s.role, 'lab.result.enter')) out.push('<button class="btn btn-small btn-primary" data-action="open-lab-result" data-id="' + esc(o.id) + '">إدخال نتيجة</button>');
      if (o.status === 'resulted' && A().can(s.role, 'lab.result.approve')) out.push('<button class="btn btn-small" data-action="lab-approve" data-id="' + esc(o.id) + '">اعتماد</button>');
      if (o.status === 'approved') out.push('<button class="btn btn-small btn-ghost" data-action="print-lab" data-id="' + esc(o.id) + '">طباعة</button>');
      return out.join('');
    };
    const table = (list, empty) => U().table(['الطلب', 'المريض', 'الطبيب', 'السعر', 'الحالة', ''], list.map((o) =>
      '<tr><td><b>' + esc(o.testName) + '</b><div class="muted">' + esc(A().arShort((o.orderedAt || '').slice(0, 10))) + ' · ' + esc(A().arTime(o.orderedAt)) + '</div></td>' +
      '<td>' + esc(o.patient ? o.patient.name : '—') + '<div class="muted">' + esc(o.patient ? o.patient.code : '') + '</div></td>' +
      '<td>' + esc(o.doctor ? o.doctor.name : '—') + '</td><td>' + A().money(o.price) + '</td>' +
      '<td>' + U().statusBadge(o.status, LAB_STATUS[o.status]) + (o.result ? '<div class="muted">' + esc(o.result.values.map((v) => v.name + ' ' + v.value).join(' · ')) + '</div>' : '') + '</td>' +
      '<td class="row-actions">' + acts(o) + '</td></tr>').join(''), empty);
    const pending = rows.filter((o) => o.status !== 'approved');
    const done = rows.filter((o) => o.status === 'approved');
    return S('#/system/lab', 'lab', 'المعمل', 'استلام العينات، إدخال النتايج، والاعتماد. المعمل شغال ٢٤ ساعة.', '',
      U().card('شغل مفتوح (' + pending.length + ')', table(pending, 'مفيش طلبات مفتوحة')) +
      U().card('نتايج معتمدة (' + done.length + ')', table(done, 'مفيش نتايج معتمدة لسه')));
  }

  function rad() {
    const s = H.state.session;
    const rows = A().radOrders(s, {});
    const acts = (o) => {
      const out = [];
      if (o.status === 'ordered' && A().can(s.role, 'rad.work')) out.push('<button class="btn btn-small" data-action="rad-start" data-id="' + esc(o.id) + '">بدء التصوير</button>');
      if ((o.status === 'in_progress' || o.status === 'reported') && A().can(s.role, 'rad.report.enter')) out.push('<button class="btn btn-small btn-primary" data-action="open-rad-report" data-id="' + esc(o.id) + '">كتابة تقرير</button>');
      if (o.status === 'reported' && A().can(s.role, 'rad.report.approve')) out.push('<button class="btn btn-small" data-action="rad-approve" data-id="' + esc(o.id) + '">اعتماد</button>');
      if (o.status === 'approved') out.push('<button class="btn btn-small btn-ghost" data-action="print-rad" data-id="' + esc(o.id) + '">طباعة</button>');
      return out.join('');
    };
    const table = (list, empty) => U().table(['الطلب', 'المريض', 'الطبيب', 'السعر', 'الحالة', ''], list.map((o) =>
      '<tr><td><b>' + esc(o.studyName) + '</b><div class="muted">' + esc(A().arShort((o.orderedAt || '').slice(0, 10))) + '</div></td>' +
      '<td>' + esc(o.patient ? o.patient.name : '—') + '</td><td>' + esc(o.doctor ? o.doctor.name : '—') + '</td><td>' + A().money(o.price) + '</td>' +
      '<td>' + U().statusBadge(o.status, RAD_STATUS[o.status]) + (o.report ? '<div class="muted">' + esc(o.report.impression) + '</div>' : '') + '</td>' +
      '<td class="row-actions">' + acts(o) + '</td></tr>').join(''), empty);
    return S('#/system/rad', 'rad', 'الأشعة', 'طلبات الأشعة والتقارير. الأشعة شغالة ٢٤ ساعة.', '',
      U().card('شغل مفتوح', table(rows.filter((o) => o.status !== 'approved'), 'مفيش طلبات مفتوحة')) +
      U().card('تقارير معتمدة', table(rows.filter((o) => o.status === 'approved'), 'مفيش تقارير معتمدة لسه')));
  }

  function invoices() {
    const s = H.state.session;
    const f = H.state.filters;
    const rows = A().invoices(s, { status: f.invStatus || '' });
    const totalDue = rows.reduce((sum, i) => sum + i.totals.due, 0);
    const body = rows.map((i) => {
      const acts = [];
      if (A().can(s.role, 'invoice.collect') && i.totals.due > 0) acts.push('<button class="btn btn-small btn-primary" data-action="open-collect" data-id="' + esc(i.id) + '">تحصيل</button>');
      acts.push('<button class="btn btn-small btn-ghost" data-action="print-invoice" data-id="' + esc(i.id) + '">طباعة</button>');
      return '<tr><td><b>#' + esc(i.id.slice(-6).toUpperCase()) + '</b><div class="muted">' + esc(A().arDate((i.createdAt || '').slice(0, 10))) + '</div></td>' +
        '<td>' + esc(i.patient ? i.patient.name : '—') + '</td>' +
        '<td>' + esc(i.items.map((x) => x.label).join(' + ')) + '</td>' +
        '<td>' + A().money(i.totals.total) + '</td><td>' + A().money(i.totals.paid) + '</td>' +
        '<td><b>' + A().money(i.totals.due) + '</b></td>' +
        '<td>' + U().statusBadge(i.totals.status, { paid: 'مدفوع', partial: 'جزئي', unpaid: 'غير مدفوع' }[i.totals.status]) + '</td>' +
        '<td class="row-actions">' + acts.join('') + '</td></tr>';
    }).join('');
    const actions = A().can(s.role, 'invoice.create') ? '<button class="btn btn-primary" data-action="open-invoice">فاتورة جديدة</button>' : '';
    return S('#/system/invoices', 'invoices', 'الفواتير والتحصيل', 'إجمالي متأخرات: ' + A().money(totalDue), actions,
      '<form class="toolbar" data-form="inv-filter">' +
      U().select('invStatus', [{ value: '', label: 'كل الفواتير' }, { value: 'unpaid', label: 'غير مدفوعة' }, { value: 'partial', label: 'مدفوعة جزئيًا' }, { value: 'paid', label: 'مدفوعة' }], f.invStatus || '') +
      '<button class="btn btn-ghost" type="submit">تصفية</button></form>' +
      U().card('', U().table(['الفاتورة', 'المريض', 'البنود', 'الإجمالي', 'المدفوع', 'المتبقي', 'الحالة', ''], body, 'مفيش فواتير'))
    );
  }

  function reports() {
    const s = H.state.session;
    const f = H.state.filters;
    const to = f.to || A().todayISO();
    let from = f.from;
    if (!from) {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      from = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    const r = A().report(s, from, to);
    const maxClinic = Math.max.apply(null, r.byClinic.map((c) => c.count).concat([1]));
    const maxDay = Math.max.apply(null, r.days.map((d) => d.paid).concat([1]));
    return S('#/system/reports', 'reports', 'التقارير', 'من ' + A().arDate(r.from) + ' إلى ' + A().arDate(r.to), '',
      '<form class="toolbar" data-form="report-filter">' +
      '<label class="inline-field">من <input class="input" type="date" name="from" value="' + esc(r.from) + '"></label>' +
      '<label class="inline-field">إلى <input class="input" type="date" name="to" value="' + esc(r.to) + '"></label>' +
      '<button class="btn btn-ghost" type="submit">عرض</button></form>' +
      '<div class="stats">' +
      U().stat('المواعيد', r.appointments, r.completed + ' مكتمل · ' + r.cancelled + ' ملغي') +
      U().stat('الإيراد المحصّل', A().money(r.revenue), 'من إجمالي ' + A().money(r.billed)) +
      U().stat('نسبة التحصيل', r.collectionRate + '%', 'متأخر ' + A().money(r.due)) +
      U().stat('مرضى جدد', r.newPatients, 'خلال الفترة') +
      U().stat('تحاليل', r.labs, 'طلب') +
      U().stat('أشعة', r.rads, 'طلب') +
      '</div>' +
      U().card('المواعيد حسب العيادة', '<div class="bars">' + r.byClinic.map((c) =>
        '<div class="bar-row"><span class="bar-label">' + esc(c.clinic.name) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + Math.round((c.count / maxClinic) * 100) + '%"></span></span>' +
        '<span class="bar-value">' + c.count + '</span></div>').join('') + '</div>') +
      U().card('تحصيل آخر ٧ أيام', '<div class="bars">' + r.days.map((d) =>
        '<div class="bar-row"><span class="bar-label">' + esc(A().arShort(d.date)) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + Math.round((d.paid / maxDay) * 100) + '%"></span></span>' +
        '<span class="bar-value">' + A().money(d.paid) + '</span></div>').join('') + '</div>') +
      U().card('إنتاجية الأطباء', U().table(['الطبيب', 'العيادة', 'مواعيد', 'كشوف مكتملة'], r.byDoctor.map((d) =>
        '<tr><td>' + esc(d.doctor.name) + '</td><td>' + esc((H.store.get().clinics.find((c) => c.id === d.doctor.clinicId) || {}).name || '') + '</td>' +
        '<td>' + d.count + '</td><td>' + d.completed + '</td></tr>').join('')))
    );
  }

  function staff() {
    const s = H.state.session;
    const rows = A().staff(s).map((u) =>
      '<tr><td><b>' + esc(u.name) + '</b><div class="muted">' + esc(u.jobTitle || '') + '</div></td>' +
      '<td><code>' + esc(u.username) + '</code></td>' +
      '<td>' + U().badge(A().ROLES[u.role].label, u.role === 'admin' ? 'accent' : 'info') + '</td>' +
      '<td>' + esc(u.phone || '—') + '</td>' +
      '<td>' + (u.active ? U().badge('نشط', 'ok') : U().badge('موقوف', 'bad')) + '</td>' +
      '<td class="row-actions">' + (u.username === 'admin' ? '<span class="muted">—</span>' :
        '<button class="btn btn-small ' + (u.active ? 'btn-danger' : '') + '" data-action="staff-toggle" data-id="' + esc(u.id) + '" data-active="' + (u.active ? '0' : '1') + '">' + (u.active ? 'إيقاف' : 'تفعيل') + '</button>') + '</td></tr>').join('');
    return S('#/system/staff', 'staff', 'الموظفين والصلاحيات', 'كل موظف ليه حساب ودور محدد. الحسابات دي تجريبية.', '',
      U().card('حسابات النظام', U().table(['الموظف', 'اسم المستخدم', 'الدور', 'الموبايل', 'الحالة', ''], rows)) +
      U().card('إيه اللي كل دور بيقدر يعمله', U().table(['الدور', 'الصلاحيات'], Object.keys(A().ROLES).map((r) =>
        '<tr><td><b>' + esc(A().ROLES[r].label) + '</b></td><td><div class="chip-row">' +
        A().ROLES[r].caps.map((c) => U().badge(A().CAPS[c], 'muted')).join(' ') + '</div></td></tr>').join('')))
    );
  }

  function permissions() {
    const s = H.state.session;
    const roles = Object.keys(A().ROLES);
    const rows = Object.keys(A().CAPS).map((cap) =>
      '<tr><td>' + esc(A().CAPS[cap]) + '</td>' + roles.map((r) =>
        '<td class="center">' + (A().can(r, cap) ? '<span class="yes">✓</span>' : '<span class="no">—</span>') + '</td>').join('') + '</tr>').join('');
    return S('#/system/permissions', 'permissions', 'مصفوفة الصلاحيات', 'دورك الحالي: ' + A().ROLES[s.role].label + ' — الشاشات والأزرار اللي مش من حقك مش بتظهر أصلًا، والنظام بيرفض أي إجراء غير مسموح حتى لو اتنفذ من الكود.', '',
      '<div class="perm-note">' + esc(A().ROLES[s.role].summary) + '</div>' +
      U().card('', U().table(['الصلاحية'].concat(roles.map((r) => A().ROLES[r].label)), [rows]))
    );
  }

  function settings() {
    const s = H.state.session;
    const db = H.store.get();
    return S('#/system/settings', 'settings', 'الإعدادات', 'بيانات الديمو والنسخ الاحتياطي.', '',
      U().card('بيانات المستشفى', '<div class="patient-facts">' +
        '<div><span class="k">الاسم</span><b>' + esc(db.hospital.name) + '</b></div>' +
        '<div><span class="k">الخط الساخن</span><b>' + esc(db.hospital.hotline) + '</b></div>' +
        '<div><span class="k">العنوان</span><b>' + esc(db.hospital.address) + '</b></div>' +
        '<div><span class="k">العملة</span><b>' + esc(db.hospital.currency) + '</b></div></div>') +
      U().card('النسخ الاحتياطي', '<p class="lead">نزّل نسخة من بيانات الديمو (مرضى، مواعيد، فواتير) أو رجّع نسخة قديمة.</p>' +
        '<div class="form-actions"><button class="btn" data-action="export-data">تنزيل نسخة JSON</button>' +
        '<label class="btn btn-ghost">استيراد نسخة<input type="file" accept="application/json" data-action="import-data" hidden></label>' +
        '<button class="btn btn-danger" data-action="reset-demo">إرجاع بيانات الديمو</button></div>' +
        '<p class="fine">البيانات كلها على الجهاز اللي بيفتح الديمو (localStorage). مفيش سيرفر ولا نسخ سحابية.</p>') +
      (A().can(s.role, 'audit.view') ? U().card('آخر العمليات', U().table(['الوقت', 'المستخدم', 'الإجراء', 'التفاصيل'], A().audit(s, 20).map((l) =>
        '<tr><td>' + esc(A().arTime(l.at)) + '</td><td>' + esc(l.userName) + ' <span class="muted">(' + esc((A().ROLES[l.role] || {}).label || l.role) + ')</span></td>' +
        '<td><code>' + esc(l.action) + '</code></td><td>' + esc(l.detail) + '</td></tr>').join(''), 'مفيش عمليات مسجلة')) : '')
    );
  }

  function denied(cap) {
    return S('#/system', 'dashboard', 'مالكش صلاحية', 'الصفحة دي مش ضمن صلاحيات دورك.', '',
      '<div class="denied-card"><div class="denied-mark">🔒</div><h2>الإجراء ده مش مسموح لدورك</h2>' +
      '<p>' + esc(cap ? 'محتاج صلاحية: ' + (A().CAPS[cap] || cap) : 'الصفحة دي مش متاحة لدورك.') + '</p>' +
      '<p class="muted">دورك الحالي: ' + esc(A().ROLES[H.state.session.role].label) + '. جرّب تدخل بحساب تاني من صفحة الدخول، أو ارجع للوحة.</p>' +
      '<a class="btn btn-primary" href="#/system">رجوع للوحة</a></div>');
  }

  H.views2 = { lab, rad, invoices, reports, staff, permissions, settings, denied, LAB_STATUS, RAD_STATUS };
})();

/* ===== modals.js ===== */
/* صحتك أمانة — النوافذ المنبثقة والطباعة */
(function () {
  const H = (window.HMS = window.HMS || {});
  const U = () => H.ui;
  const A = () => H.api;
  const esc = (s) => U().esc(s);
  const db = () => H.store.get();

  function patientOptions(selected) {
    return [{ value: '', label: 'اختار المريض' }].concat(db().patients.map((p) => ({ value: p.id, label: p.name + ' — ' + p.code })));
  }

  function bookModal() {
    const d = db();
    const st = H.state.modalData || {};
    const docs = d.doctors;
    const slots = [];
    for (let h = 9; h <= 20; h++) { slots.push(String(h).padStart(2, '0') + ':00'); slots.push(String(h).padStart(2, '0') + ':30'); }
    const dayList = [];
    for (let i = 0; i < 7; i++) {
      const x = new Date(); x.setDate(x.getDate() + i);
      const key = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
      dayList.push({ value: key, label: A().arDate(key) });
    }
    return {
      title: 'حجز موعد جديد',
      body: '<form data-form="book-staff" class="form-grid">' +
        U().field('المريض', U().select('patientId', patientOptions(st.patientId), st.patientId || ''), 'أو اكتب بيانات مريض جديد تحت') +
        U().field('الطبيب', U().select('doctorId', docs.map((x) => ({ value: x.id, label: x.name + ' — ' + A().money(x.fee) })), st.doctorId || '')) +
        U().field('اليوم', U().select('date', dayList, st.date || A().todayISO())) +
        U().field('الميعاد', U().select('time', slots.map((s) => ({ value: s, label: s })), st.time || '10:00')) +
        '<div class="grid-2 full"><div class="divider">أو مريض جديد</div>' +
        U().field('الاسم', U().input('patientName', st.patientName || '')) +
        U().field('الموبايل', U().input('patientPhone', st.patientPhone || '', 'inputmode="tel"')) + '</div>' +
        '<div class="full">' + U().field('الشكوى', U().textarea('complaint', st.complaint || '', 'rows="2"')) + '</div>' +
        '</form>',
      footer: '<button class="btn btn-ghost" data-action="close-modal">إلغاء</button><button class="btn btn-primary" data-action="submit-book">تأكيد الحجز</button>'
    };
  }

  function newPatientModal() {
    return {
      title: 'مريض جديد',
      body: '<form data-form="new-patient" class="form-grid">' +
        '<div class="full">' + U().field('الاسم بالكامل', U().input('name', '', 'required')) + '</div>' +
        U().field('الموبايل', U().input('phone', '', 'inputmode="tel"')) +
        U().field('السن', U().input('age', '', 'type="number" min="0" max="120"')) +
        U().field('النوع', U().select('gender', [{ value: 'male', label: 'ذكر' }, { value: 'female', label: 'أنثى' }])) +
        U().field('فصيلة الدم', U().input('blood', '')) +
        '<div class="full">' + U().field('العنوان', U().input('address', '')) + '</div>' +
        U().field('حساسية', U().input('allergies', '')) +
        U().field('أمراض مزمنة', U().input('chronic', '')) +
        '</form>',
      footer: '<button class="btn btn-ghost" data-action="close-modal">إلغاء</button><button class="btn btn-primary" data-action="submit-new-patient">حفظ الملف</button>'
    };
  }

  function visitModal(apptId) {
    const appt = db().appointments.find((a) => a.id === apptId);
    const p = appt ? db().patients.find((x) => x.id === appt.patientId) : null;
    const v = p && p.lastVitals ? p.lastVitals : {};
    const rxRow = (i) => '<div class="rx-row"><input class="input" name="drug' + i + '" placeholder="اسم الدواء والجرعة">' +
      '<input class="input" name="dose' + i + '" placeholder="الجرعة (مثال: قرص كل ٨ ساعات)">' +
      '<input class="input" name="dur' + i + '" placeholder="المدة (مثال: ٧ أيام)"></div>';
    return {
      title: 'إنهاء الكشف — ' + (p ? p.name : ''),
      size: 'wide',
      body: '<form data-form="visit" data-appt="' + esc(apptId) + '">' +
        '<div class="grid-4">' +
        U().field('ضغط الدم', U().input('bp', v.bp || '', 'placeholder="120/80"')) +
        U().field('النبض', U().input('pulse', v.pulse || '', 'inputmode="numeric"')) +
        U().field('الحرارة', U().input('temp', v.temp || '', 'placeholder="37.0"')) +
        U().field('الوزن', U().input('weight', v.weight || '', 'inputmode="decimal"')) +
        '</div>' +
        U().field('التشخيص', U().input('diagnosis', '', 'required')) +
        U().field('الشكوى', U().textarea('complaint', appt ? appt.complaint : '', 'rows="2"')) +
        U().field('ملاحظات وتعليمات', U().textarea('notes', '', 'rows="2"')) +
        '<div class="divider">الروشتة</div><div class="rx-rows">' + rxRow(1) + rxRow(2) + rxRow(3) + '</div>' +
        '</form>',
      footer: '<button class="btn btn-ghost" data-action="close-modal">إلغاء</button><button class="btn btn-primary" data-action="submit-visit">حفظ الزيارة والروشتة</button>'
    };
  }

  function labResultModal(orderId) {
    const o = db().labOrders.find((x) => x.id === orderId);
    const test = db().catalogs.lab.find((t) => t.id === (o ? o.testId : ''));
    const names = test && test.template ? test.template.split('|') : [o ? o.testName : 'النتيجة'];
    const existing = o && o.result ? o.result.values : [];
    return {
      title: 'إدخال نتيجة — ' + (o ? o.testName : ''),
      body: '<form data-form="lab-result" data-order="' + esc(orderId) + '">' +
        names.map((n, i) => {
          const found = existing.find((v) => v.name === n) || {};
          return '<div class="result-row"><span class="result-name">' + esc(n) + '</span>' +
            '<input class="input" name="value' + i + '" value="' + esc(found.value || '') + '" data-name="' + esc(n) + '" placeholder="النتيجة">' +
            '<span class="result-unit">' + esc(found.unit || (test ? test.unit : '')) + '</span>' +
            '<span class="result-range">المعدل: ' + esc(test ? test.range : '') + '</span></div>';
        }).join('') +
        U().field('ملاحظة على النتيجة', U().textarea('note', o && o.result ? o.result.note : '', 'rows="2"')) +
        '</form>',
      footer: '<button class="btn btn-ghost" data-action="close-modal">إلغاء</button><button class="btn btn-primary" data-action="submit-lab-result">حفظ النتيجة</button>'
    };
  }

  function radReportModal(orderId) {
    const o = db().radOrders.find((x) => x.id === orderId);
    const rep = o && o.report ? o.report : {};
    return {
      title: 'تقرير أشعة — ' + (o ? o.studyName : ''),
      body: '<form data-form="rad-report" data-order="' + esc(orderId) + '">' +
        U().field('النتيجة (Findings)', U().textarea('findings', rep.findings || '', 'rows="4" required')) +
        U().field('الانطباع (Impression)', U().textarea('impression', rep.impression || '', 'rows="2" required')) +
        '</form>',
      footer: '<button class="btn btn-ghost" data-action="close-modal">إلغاء</button><button class="btn btn-primary" data-action="submit-rad-report">حفظ التقرير</button>'
    };
  }

  function invoiceModal() {
    const itemRow = (i) => '<div class="item-row"><input class="input" name="label' + i + '" placeholder="البند (كشف، تحليل، أشعة)">' +
      '<input class="input" name="amount' + i + '" type="number" min="0" step="5" placeholder="المبلغ"></div>';
    return {
      title: 'فاتورة جديدة',
      body: '<form data-form="invoice">' +
        U().field('المريض', U().select('patientId', patientOptions())) +
        '<div class="divider">البنود</div><div class="item-rows">' + itemRow(1) + itemRow(2) + itemRow(3) + '</div>' +
        '<p class="fine">اكتب البند والمبلغ. الأسعار هنا تجريبية.</p>' +
        '</form>',
      footer: '<button class="btn btn-ghost" data-action="close-modal">إلغاء</button><button class="btn btn-primary" data-action="submit-invoice">حفظ الفاتورة</button>'
    };
  }

  function collectModal(invId) {
    const inv = db().invoices.find((i) => i.id === invId);
    const t = inv ? A().invoiceTotals(inv) : { due: 0 };
    return {
      title: 'تحصيل — #' + (invId || '').slice(-6).toUpperCase(),
      body: '<form data-form="collect" data-inv="' + esc(invId) + '">' +
        '<div class="collect-sum"><span>المتبقي</span><b>' + A().money(t.due) + '</b></div>' +
        U().field('المبلغ المحصّل', U().input('amount', t.due, 'type="number" min="1" max="' + t.due + '" required')) +
        U().field('طريقة الدفع', U().select('method', [{ value: 'كاش', label: 'كاش' }, { value: 'فيزا', label: 'فيزا / ماستر' }, { value: 'محفظة', label: 'محفظة إلكترونية' }])) +
        '</form>',
      footer: '<button class="btn btn-ghost" data-action="close-modal">إلغاء</button><button class="btn btn-primary" data-action="submit-collect">تأكيد التحصيل</button>'
    };
  }

  /* ---------- الطباعة ---------- */
  function printInvoice(invId) {
    const inv = db().invoices.find((i) => i.id === invId);
    if (!inv) return;
    const p = db().patients.find((x) => x.id === inv.patientId);
    const t = A().invoiceTotals(inv);
    const html = '<div class="print-meta"><div><b>المريض:</b> ' + esc(p ? p.name : '') + ' — ' + esc(p ? p.code : '') + '</div>' +
      '<div><b>رقم الفاتورة:</b> #' + esc(inv.id.slice(-6).toUpperCase()) + '</div>' +
      '<div><b>التاريخ:</b> ' + esc(A().arDate((inv.createdAt || '').slice(0, 10))) + '</div></div>' +
      '<table class="print-table"><thead><tr><th>البند</th><th>المبلغ</th></tr></thead><tbody>' +
      inv.items.map((i) => '<tr><td>' + esc(i.label) + '</td><td>' + A().money(i.amount) + '</td></tr>').join('') +
      '</tbody><tfoot><tr><td>الإجمالي</td><td>' + A().money(t.total) + '</td></tr>' +
      '<tr><td>المدفوع</td><td>' + A().money(t.paid) + '</td></tr>' +
      '<tr><td>المتبقي</td><td>' + A().money(t.due) + '</td></tr></tfoot></table>' +
      (inv.payments && inv.payments.length ? '<div class="print-meta"><div><b>آخر دفعة:</b> ' + A().money(inv.payments[inv.payments.length - 1].amount) + ' — ' + esc(inv.payments[inv.payments.length - 1].method) + '</div></div>' : '');
    U().printDoc('فاتورة', html);
  }

  function printVisit(visitId) {
    const v = db().visits.find((x) => x.id === visitId);
    if (!v) return;
    const p = db().patients.find((x) => x.id === v.patientId);
    const d = db().doctors.find((x) => x.id === v.doctorId);
    const html = '<div class="print-meta"><div><b>المريض:</b> ' + esc(p ? p.name : '') + ' — ' + esc(p ? p.age : '') + ' سنة</div>' +
      '<div><b>الطبيب:</b> ' + esc(d ? d.name : '') + '</div><div><b>التاريخ:</b> ' + esc(A().arDate(v.date)) + '</div></div>' +
      '<div class="print-block"><b>التشخيص:</b> ' + esc(v.diagnosis || '—') + '</div>' +
      '<table class="print-table"><thead><tr><th>الدواء</th><th>الجرعة</th><th>المدة</th></tr></thead><tbody>' +
      (v.prescription || []).map((r) => '<tr><td>' + esc(r.drug) + '</td><td>' + esc(r.dose) + '</td><td>' + esc(r.duration) + '</td></tr>').join('') +
      '</tbody></table>' + (v.notes ? '<div class="print-block"><b>تعليمات:</b> ' + esc(v.notes) + '</div>' : '') +
      '<div class="print-sign">توقيع الطبيب: ____________________</div>';
    U().printDoc('روشتة طبية', html);
  }

  function printLab(orderId) {
    const o = db().labOrders.find((x) => x.id === orderId);
    if (!o) return;
    const p = db().patients.find((x) => x.id === o.patientId);
    const html = '<div class="print-meta"><div><b>المريض:</b> ' + esc(p ? p.name : '') + ' — ' + esc(p ? p.code : '') + '</div>' +
      '<div><b>التحليل:</b> ' + esc(o.testName) + '</div><div><b>التاريخ:</b> ' + esc(A().arDate((o.resultedAt || o.orderedAt || '').slice(0, 10))) + '</div></div>' +
      '<table class="print-table"><thead><tr><th>القياس</th><th>النتيجة</th><th>الوحدة</th><th>المعدل الطبيعي</th></tr></thead><tbody>' +
      ((o.result || {}).values || []).map((v) => '<tr><td>' + esc(v.name) + '</td><td><b>' + esc(v.value) + '</b></td><td>' + esc(v.unit || '') + '</td><td>' + esc(v.range || '') + '</td></tr>').join('') +
      '</tbody></table>' + (o.result && o.result.note ? '<div class="print-block"><b>ملاحظة:</b> ' + esc(o.result.note) + '</div>' : '') +
      '<div class="print-sign">اعتماد: ' + esc(o.approvedBy || '—') + '</div>';
    U().printDoc('تقرير تحليل', html);
  }

  function printRad(orderId) {
    const o = db().radOrders.find((x) => x.id === orderId);
    if (!o) return;
    const p = db().patients.find((x) => x.id === o.patientId);
    const rep = o.report || {};
    const html = '<div class="print-meta"><div><b>المريض:</b> ' + esc(p ? p.name : '') + '</div>' +
      '<div><b>الأشعة:</b> ' + esc(o.studyName) + '</div><div><b>التاريخ:</b> ' + esc(A().arDate((o.reportAt || o.orderedAt || '').slice(0, 10))) + '</div></div>' +
      '<div class="print-block"><b>النتيجة:</b><br>' + esc(rep.findings || '—') + '</div>' +
      '<div class="print-block"><b>الانطباع:</b><br>' + esc(rep.impression || '—') + '</div>' +
      '<div class="print-sign">اعتماد: ' + esc(o.approvedBy || '—') + '</div>';
    U().printDoc('تقرير أشعة', html);
  }

  H.modals = { bookModal, newPatientModal, visitModal, labResultModal, radReportModal, invoiceModal, collectModal, printInvoice, printVisit, printLab, printRad };
})();

/* ===== boot.js ===== */
/* صحتك أمانة — التوجيه والأحداث */
(function () {
  const H = (window.HMS = window.HMS || {});
  const U = () => H.ui;
  const A = () => H.api;
  const esc = (s) => U().esc(s);
  const SESSION_KEY = 'hms.session.v3';

  H.state = {
    session: null,
    route: '#/',
    filters: {},
    tab: 'visits',
    booking: { clinicId: '', doctorId: '', date: '', time: '', name: '', phone: '', complaint: '' },
    bookingDone: null,
    loginError: '',
    modal: null,
    modalData: {}
  };

  const todayISO = () => A().todayISO();

  /* ---------- الجلسة ---------- */
  function restoreSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (raw) H.state.session = JSON.parse(raw);
    } catch (e) { H.state.session = null; }
  }
  function persistSession() {
    try {
      if (H.state.session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(H.state.session));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  /* ---------- التوجيه ---------- */
  function routeOf() {
    return (location.hash || '#/').split('?')[0];
  }
  function currentPath() {
    return location.hash || '#/';
  }

  function renderApp(path) {
    const s = H.state.session;
    const V1 = H.views1, V2 = H.views2;
    const base = path.replace(/\?.*$/, '');
    if (base === '#/system' || base === '#/system/') return V1.dashboard();
    if (base === '#/system/appointments') {
      if (!A().can(s.role, 'appointment.view')) return V2.denied('appointment.view');
      return V1.appointments();
    }
    if (base === '#/system/patients') {
      if (!A().can(s.role, 'patient.view')) return V2.denied('patient.view');
      return V1.patients();
    }
    const m = base.match(/^#\/system\/patients\/(.+)$/);
    if (m) {
      if (!A().can(s.role, 'patient.file')) return V2.denied('patient.file');
      try { return V1.patientFile(decodeURIComponent(m[1])); }
      catch (e) { return V2.denied('patient.file'); }
    }
    if (base === '#/system/lab') return A().can(s.role, 'lab.work') ? V2.lab() : V2.denied('lab.work');
    if (base === '#/system/rad') return A().can(s.role, 'rad.work') ? V2.rad() : V2.denied('rad.work');
    if (base === '#/system/invoices') return A().can(s.role, 'invoice.view') ? V2.invoices() : V2.denied('invoice.view');
    if (base === '#/system/reports') return A().can(s.role, 'report.view') ? V2.reports() : V2.denied('report.view');
    if (base === '#/system/staff') return A().can(s.role, 'staff.manage') ? V2.staff() : V2.denied('staff.manage');
    if (base === '#/system/permissions') return V2.permissions();
    if (base === '#/system/settings') return A().can(s.role, 'settings.manage') ? V2.settings() : V2.denied('settings.manage');
    return V1.dashboard();
  }

  function renderSite(path) {
    const base = path.split('?')[0];
    if (base === '#/departments') return H.site.departments();
    if (base === '#/doctors') return H.site.doctors(path);
    if (base === '#/book') return H.site.book(path);
    if (base === '#/about') return H.site.about();
    return H.site.home();
  }

  function render() {
    const path = currentPath();
    H.state.route = path;
    const root = document.getElementById('root');
    let html;
    const isApp = path.indexOf('#/system') === 0;
    if (isApp && !H.state.session) html = H.views1.loginView();
    else if (isApp) html = renderApp(path);
    else html = renderSite(path);

    root.innerHTML = html +
      '<div id="modal-host"></div><div id="toast-host" class="toast-host"></div><div id="print-area" class="print-area"></div>';
    if (H.state.modal) openModal(H.state.modal);
    window.scrollTo(0, 0);
  }

  /* ---------- النوافذ ---------- */
  function openModal(spec) {
    const host = document.getElementById('modal-host');
    if (!host) return;
    host.innerHTML = U().modal(spec.title, spec.body, spec.footer, spec.size);
  }
  function closeModal() {
    H.state.modal = null;
    H.state.modalData = {};
    const host = document.getElementById('modal-host');
    if (host) host.innerHTML = '';
  }
  function showModal(spec) {
    H.state.modal = spec;
    openModal(spec);
  }

  /* ---------- الأحداث ---------- */
  function handleError(e) {
    if (e && e.code === 'denied') {
      U().toast(e.message, 'bad');
      return;
    }
    U().toast((e && e.message) || 'حصل خطأ', 'bad');
  }

  document.addEventListener('click', function (ev) {
    const target = ev.target.closest('[data-action]');
    if (!target) return;
    const action = target.getAttribute('data-action');
    const id = target.getAttribute('data-id');
    const s = H.state.session;
    const db = H.store.get();

    try {
      switch (action) {
        case 'close-modal':
          if (ev.target === target || target.classList.contains('icon-btn') || target.classList.contains('btn')) closeModal();
          return;
        case 'demo-login': {
          const u = target.getAttribute('data-user');
          const p = target.getAttribute('data-pass');
          const form = document.querySelector('form[data-form="login"]');
          if (form) { form.username.value = u; form.password.value = p; }
          doLogin(u, p);
          return;
        }
        case 'toggle-nav':
          document.body.classList.toggle('nav-open');
          return;
        case 'logout':
          H.state.session = null;
          persistSession();
          location.hash = '#/system';
          render();
          U().toast('تم تسجيل الخروج');
          return;
        case 'open-patient':
          location.hash = '#/system/patients/' + encodeURIComponent(id);
          return;
        case 'back-patients':
          location.hash = '#/system/patients';
          return;
        case 'patient-tab':
          H.state.tab = target.getAttribute('data-tab');
          render();
          return;
        case 'appt-status': {
          const status = target.getAttribute('data-status');
          A().setAppointmentStatus(s, id, status);
          U().toast('تم تحديث حالة الموعد');
          render();
          return;
        }
        case 'open-visit':
          showModal(H.modals.visitModal(id));
          return;
        case 'open-book':
          showModal(H.modals.bookModal());
          return;
        case 'open-new-patient':
          showModal(H.modals.newPatientModal());
          return;
        case 'lab-collect':
          A().labCollect(s, id);
          U().toast('تم استلام العينة');
          render();
          return;
        case 'lab-approve':
          A().labApprove(s, id);
          U().toast('تم اعتماد النتيجة');
          render();
          return;
        case 'open-lab-result':
          showModal(H.modals.labResultModal(id));
          return;
        case 'rad-start':
          A().radStart(s, id);
          U().toast('بدأ التصوير');
          render();
          return;
        case 'rad-approve':
          A().radApprove(s, id);
          U().toast('تم اعتماد التقرير');
          render();
          return;
        case 'open-rad-report':
          showModal(H.modals.radReportModal(id));
          return;
        case 'open-invoice':
          showModal(H.modals.invoiceModal());
          return;
        case 'open-collect':
          showModal(H.modals.collectModal(id));
          return;
        case 'print-invoice':
          H.modals.printInvoice(id);
          return;
        case 'print-visit':
          H.modals.printVisit(id);
          return;
        case 'print-lab':
          H.modals.printLab(id);
          return;
        case 'print-rad':
          H.modals.printRad(id);
          return;
        case 'staff-toggle':
          A().setStaffActive(s, id, target.getAttribute('data-active') === '1');
          U().toast('تم تحديث حالة الحساب');
          render();
          return;
        case 'export-data':
          U().download('sahatek-amana-backup.json', JSON.stringify(H.store.get(), null, 2));
          U().toast('تم تنزيل نسخة من البيانات');
          return;
        case 'reset-demo':
          if (confirm('هترجع كل البيانات لحالتها الأصلية. متأكد؟')) {
            A().resetDemo(s);
            U().toast('تم إرجاع بيانات الديمو');
            render();
          }
          return;
        case 'pick-slot':
          H.state.booking.time = target.getAttribute('data-time');
          render();
          return;
        case 'book-again':
          H.state.bookingDone = null;
          H.state.booking = { clinicId: '', doctorId: '', date: '', time: '', name: '', phone: '', complaint: '' };
          render();
          return;
        case 'submit-book': {
          const form = document.querySelector('form[data-form="book-staff"]');
          if (!form) return;
          const d = U().formData(form);
          const appt = A().book(s, {
            patientId: d.patientId || null, patientName: d.patientName, patientPhone: d.patientPhone,
            doctorId: d.doctorId, date: d.date, time: d.time, complaint: d.complaint
          });
          closeModal();
          U().toast('تم الحجز — ' + appt.time);
          render();
          return;
        }
        case 'submit-new-patient': {
          const form = document.querySelector('form[data-form="new-patient"]');
          if (!form) return;
          const d = U().formData(form);
          const p = A().createPatient(s, d);
          closeModal();
          U().toast('تم فتح ملف ' + p.name);
          location.hash = '#/system/patients/' + encodeURIComponent(p.id);
          return;
        }
        case 'submit-visit': {
          const form = document.querySelector('form[data-form="visit"]');
          if (!form) return;
          const d = U().formData(form);
          const rx = [];
          for (let i = 1; i <= 3; i++) {
            if (d['drug' + i]) rx.push({ drug: d['drug' + i], dose: d['dose' + i] || '', duration: d['dur' + i] || '' });
          }
          const visit = A().createVisit(s, {
            appointmentId: form.getAttribute('data-appt'),
            complaint: d.complaint, diagnosis: d.diagnosis, notes: d.notes,
            vitals: { bp: d.bp, pulse: d.pulse, temp: d.temp, weight: d.weight },
            prescription: rx
          });
          closeModal();
          U().toast('تم حفظ الزيارة');
          H.state.tab = 'visits';
          location.hash = '#/system/patients/' + encodeURIComponent(visit.patientId);
          return;
        }
        case 'submit-lab-result': {
          const form = document.querySelector('form[data-form="lab-result"]');
          if (!form) return;
          const d = U().formData(form);
          const values = Array.prototype.slice.call(form.querySelectorAll('input[data-name]')).map((inp, idx) => ({
            name: inp.getAttribute('data-name'),
            value: d['value' + idx],
            unit: (form.querySelectorAll('.result-unit')[idx] || {}).textContent || '',
            range: ''
          }));
          A().labResult(s, form.getAttribute('data-order'), values, d.note);
          closeModal();
          U().toast('تم حفظ النتيجة');
          render();
          return;
        }
        case 'submit-rad-report': {
          const form = document.querySelector('form[data-form="rad-report"]');
          if (!form) return;
          const d = U().formData(form);
          A().radReport(s, form.getAttribute('data-order'), d.findings, d.impression);
          closeModal();
          U().toast('تم حفظ التقرير');
          render();
          return;
        }
        case 'submit-invoice': {
          const form = document.querySelector('form[data-form="invoice"]');
          if (!form) return;
          const d = U().formData(form);
          const items = [];
          for (let i = 1; i <= 3; i++) {
            if (d['label' + i] && Number(d['amount' + i]) > 0) items.push({ label: d['label' + i], amount: Number(d['amount' + i]) });
          }
          A().createInvoice(s, { patientId: d.patientId, items });
          closeModal();
          U().toast('تم إنشاء الفاتورة');
          render();
          return;
        }
        case 'submit-collect': {
          const form = document.querySelector('form[data-form="collect"]');
          if (!form) return;
          const d = U().formData(form);
          A().collect(s, form.getAttribute('data-inv'), d.amount, d.method);
          closeModal();
          U().toast('تم التحصيل');
          render();
          return;
        }
        default:
          return;
      }
    } catch (e) {
      handleError(e);
    }
  });

  document.addEventListener('submit', function (ev) {
    const form = ev.target.closest('form[data-form]');
    if (!form) return;
    ev.preventDefault();
    const kind = form.getAttribute('data-form');
    const d = U().formData(form);
    try {
      if (kind === 'login') { doLogin(d.username, d.password); return; }
      if (kind === 'appt-filter') {
        H.state.filters.date = d.date;
        H.state.filters.status = d.status;
        render();
        return;
      }
      if (kind === 'inv-filter') {
        H.state.filters.invStatus = d.invStatus;
        render();
        return;
      }
      if (kind === 'report-filter') {
        H.state.filters.from = d.from;
        H.state.filters.to = d.to;
        render();
        return;
      }
      if (kind === 'patient-search') {
        H.state.filters.q = d.q;
        render();
        return;
      }
      if (kind === 'book') {
        const b = H.state.booking;
        const doctor = H.store.get().doctors.find((x) => x.id === b.doctorId);
        if (!b.doctorId) throw new Error('اختار الطبيب');
        if (!b.time) throw new Error('اختار الميعاد');
        if (!d.name || !d.phone) throw new Error('اكتب الاسم ورقم الموبايل');
        const appt = A().book(null, {
          publicBooking: true, doctorId: b.doctorId, date: b.date || todayISO(), time: b.time,
          patientName: d.name, patientPhone: d.phone, complaint: d.complaint
        });
        H.state.bookingDone = {
          code: appt.id.slice(-6).toUpperCase(),
          doctor: doctor ? doctor.name : '',
          clinic: (H.store.get().clinics.find((c) => c.id === (doctor || {}).clinicId) || {}).name || '',
          date: appt.date, time: appt.time, name: d.name
        };
        H.state.booking = { clinicId: '', doctorId: '', date: '', time: '', name: '', phone: '', complaint: '' };
        render();
        return;
      }
    } catch (e) {
      handleError(e);
    }
  });

  document.addEventListener('change', function (ev) {
    const el = ev.target;
    const form = el.closest && el.closest('form[data-form="book"]');
    if (form) {
      const b = H.state.booking;
      const name = el.getAttribute('name');
      if (name === 'clinicId') { b.clinicId = el.value; b.doctorId = ''; b.time = ''; }
      if (name === 'doctorId') { b.doctorId = el.value; b.time = ''; }
      if (name === 'date') { b.date = el.value; b.time = ''; }
      if (name === 'name' || name === 'phone' || name === 'complaint') {
        b[name] = el.value;
        return;
      }
      const scrollY = window.scrollY;
      render();
      window.scrollTo(0, scrollY);
      return;
    }
    if (el.getAttribute('data-action') === 'import-data' && el.files && el.files[0]) {
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || parsed.version !== 3) throw new Error('الملف مش نسخة صحيحة');
          localStorage.setItem('hms.v3', JSON.stringify(parsed));
          location.reload();
        } catch (e) { U().toast('الملف مش صالح', 'bad'); }
      };
      reader.readAsText(el.files[0]);
    }
  });

  function doLogin(username, password) {
    const actor = A().login(username, password);
    if (!actor) {
      H.state.loginError = 'اسم المستخدم أو الرقم السري غلط. اختار حساب من حسابات التجربة تحت.';
      render();
      return;
    }
    H.state.loginError = '';
    H.state.session = actor;
    persistSession();
    if (location.hash.indexOf('#/system') !== 0) location.hash = '#/system';
    render();
    U().toast('أهلًا ' + actor.name);
  }

  window.addEventListener('hashchange', function () {
    H.state.modal = null;
    document.body.classList.remove('nav-open');
    render();
  });

  /* ---------- التشغيل ---------- */
  function boot() {
    H.store.load();
    restoreSession();
    if (!location.hash) location.hash = '#/';
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  H.app = { render, doLogin };
})();
