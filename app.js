/* صحتك أمانة — standalone demo app (no build step). */
(function () {
    'use strict';
    var H = window.HMS;
    var LS = 'hms.v2';
    var blank = function () {
        return { appts: [], apptStatus: {}, labs: {}, labResults: {}, rads: {}, radReports: {}, paid: [], patients: [], staffOff: [], newLabs: [], newRads: [] };
    };
    var saved = load();
    var session = null;
    var view = 'dashboard';
    var diagTab = 'lab';
    var apptDay = H.isoDate(0);
    var staffRole = 'all';
    var patientQuery = '';
    var openPatient = false;
    var openAppt = false;
    var msg = '';
    var booking = { deptId: '', doctorId: '', date: H.isoDate(0), time: '', name: '', phone: '', complaint: '', error: '', done: '', code: '' };

    function load() {
        try {
            var raw = localStorage.getItem(LS);
            if (!raw) return blank();
            var parsed = JSON.parse(raw);
            return Object.assign(blank(), parsed);
        } catch (e) { return blank(); }
    }
    function save() { try { localStorage.setItem(LS, JSON.stringify(saved)); } catch (e) { } }
    function set(patch) { Object.assign(saved, patch); save(); render(); }

    var patients = function () { return saved.patients.concat(H.patients); };
    var appts = function () {
        return H.seedAppts.concat(saved.appts).map(function (a) {
            return Object.assign({}, a, { status: saved.apptStatus[a.id] || a.status });
        });
    };
    var labs = function () {
        return H.seedLabs.concat(saved.newLabs).map(function (l) {
            return Object.assign({}, l, {
                status: saved.labs[l.id] || l.status,
                result: saved.labResults[l.id] !== undefined ? saved.labResults[l.id] : l.result
            });
        });
    };
    var rads = function () {
        return H.seedRads.concat(saved.newRads).map(function (r) {
            return Object.assign({}, r, {
                status: saved.rads[r.id] || r.status,
                report: saved.radReports[r.id] !== undefined ? saved.radReports[r.id] : r.report
            });
        });
    };
    var staff = function () {
        return H.seedStaff.map(function (s) { return Object.assign({}, s, { active: saved.staffOff.indexOf(s.id) === -1 ? s.active : false }); });
    };
    var invoices = function () {
        return H.seedInvoices.map(function (i) { return Object.assign({}, i, { paid: saved.paid.indexOf(i.id) !== -1 ? true : i.paid }); });
    };
    var patientName = function (id) { var p = patients().filter(function (x) { return x.id === id; })[0]; return p ? p.name : '—'; };
    var doctorName = function (id) { var d = H.doctors.filter(function (x) { return x.id === id; })[0]; return d ? d.name : '—'; };
    var deptName = function (id) { var d = H.depts.filter(function (x) { return x.id === id; })[0]; return d ? d.name : '—'; };
    var can = function (cap) { return session ? H.allowed(session.role, cap) : false; };
    var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

    function tone(status) {
        if (status === 'انتهى' || status === 'جاهز' || status === 'مدفوع') return 'done';
        if (status === 'داخل الكشف' || status === 'جاري') return 'ok';
        if (status === 'ملغي') return 'off';
        return 'wait';
    }
    function badge(status) { return '<span class="sh-badge sh-badge-' + tone(status) + '">' + status + '</span>'; }
    function stat(label, value, hint) {
        return '<div class="sh-stat"><div class="sh-stat-label">' + label + '</div><div class="sh-stat-value">' + value + '</div>' + (hint ? '<div class="sh-stat-hint">' + hint + '</div>' : '') + '</div>';
    }
    function panel(title, sub, action, body) {
        return '<section class="sh-panel"><div class="sh-panel-head"><div><h3 class="sh-panel-title">' + title + '</h3>' + (sub ? '<p class="sh-panel-sub">' + sub + '</p>' : '') + '</div>' + (action ? '<div>' + action + '</div>' : '') + '</div>' + body + '</section>';
    }
    function table(head, rows) {
        if (!rows.length) return '<p class="sh-empty">مفيش بيانات هنا.</p>';
        return '<div class="sh-table-wrap"><table class="sh-table"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
    }
    function field(label, control) { return '<label class="sh-field"><span class="sh-field-label">' + label + '</span>' + control + '</label>'; }
    function select(id, options, value) {
        return '<select class="sh-input" id="' + id + '">' + options.map(function (o) {
            return '<option value="' + esc(o.value) + '"' + (o.value === value ? ' selected' : '') + '>' + esc(o.label) + '</option>';
        }).join('') + '</select>';
    }
    function btn(label, act, cls, extra) {
        return '<button type="button" class="' + (cls || 'sh-btn sh-btn-sm') + '" data-act="' + act + '" ' + (extra || '') + '>' + label + '</button>';
    }

    function brand() {
        return '<div class="sh-brand"><span class="sh-brand-mark">✚</span><div><div class="sh-brand-name">' + H.hospital.name + '</div><div class="sh-brand-sub">' + H.hospital.tagline + '</div></div><div class="sh-brand-phone"><span>خط ساخن</span><b><bdi dir="ltr">' + H.hospital.hotline + '</bdi></b></div></div>';
    }
    function siteNav() {
        var items = [['#/', 'الرئيسية'], ['#/departments', 'الأقسام'], ['#/doctors', 'الأطباء'], ['#/book', 'احجز موعد'], ['#/about', 'عن الديمو'], ['#/system', 'النظام']];
        var path = location.hash.replace('#', '') || '/';
        return '<nav class="sh-nav">' + items.map(function (it) {
            var on = it[0].replace('#', '') === path || (path === '/' && it[0] === '#/');
            return '<a href="' + it[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + it[1] + '</a>';
        }).join('') + '</nav>';
    }

    /* ---------- public site ---------- */
    function deptCard(d) {
        return '<article class="sh-card"><div class="sh-card-icon">' + icon(d.kind) + '</div><h3 class="sh-card-title">' + d.name + '</h3><p class="sh-card-text">' + d.desc + '</p><dl class="sh-mini"><div><dt>المواعيد</dt><dd>' + d.hours + '</dd></div><div><dt>المكان</dt><dd>' + d.room + '</dd></div></dl></article>';
    }
    function icon(kind) {
        var c = 'width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
        if (kind === 'reception') return '<svg ' + c + '><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
        if (kind === 'lab') return '<svg ' + c + '><path d="M9 3h6M10 3v6.2L5.6 17.4A2 2 0 0 0 7.4 20.5h9.2a2 2 0 0 0 1.8-3.1L14 9.2V3"/><path d="M8.2 15h7.6"/></svg>';
        if (kind === 'radiology') return '<svg ' + c + '><rect x="3.8" y="3.8" width="16.4" height="16.4" rx="2.4"/><path d="M3.8 12h16.4M12 3.8v16.4"/></svg>';
        return '<svg ' + c + '><path d="M12 4.5v15M4.5 12h15"/></svg>';
    }
    function homeView() {
        var today = H.isoDate(0);
        var todays = appts().filter(function (a) { return a.date === today; });
        var clinics = H.depts.filter(function (d) { return d.kind === 'clinic'; });
        var services = H.depts.filter(function (d) { return d.kind !== 'clinic'; });
        return '<div class="sh-site">' +
            '<section class="sh-hero"><div><div class="sh-eyebrow">مستشفى ' + H.hospital.name + '</div>' +
            '<h1 class="sh-hero-title">رعايتك في أي وقت، وملفك الطبي في مكان واحد</h1>' +
            '<p class="sh-hero-sub">' + H.hospital.intro + '</p>' +
            '<div class="sh-hero-actions"><a class="sh-btn sh-btn-primary" href="#/book">احجز موعد عيادة</a><a class="sh-btn" href="#/system">دخول نظام المستشفى</a></div>' +
            '<p class="sh-hero-note">' + todays.length + ' موعد مسجل اليوم · خط ساخن <bdi dir="ltr">' + H.hospital.hotline + '</bdi></p></div>' +
            '<div class="sh-hero-panel"><div class="sh-hero-panel-title">مفتوح الآن</div><ul class="sh-hero-list">' +
            '<li><span>استقبال باطنة</span><b>٢٤ ساعة</b></li><li><span>استقبال أنف وأذن</span><b>٢٤ ساعة</b></li><li><span>المعمل</span><b>٢٤ ساعة</b></li><li><span>الأشعة</span><b>٢٤ ساعة</b></li>' +
            '</ul><div class="sh-hero-foot">' + H.arDay(today) + ' ' + H.arDate(today) + '</div></div></section>' +
            '<figure class="sh-hero-figure"><img src="./hero.jpg" alt="رسم توضيحي لاستقبال المستشفى: مكتب استقبال دائري وحائط أخضر مزرق ومقاعد انتظار" /><figcaption>صورة توضيحية للاستقبال، مش صورة حقيقية للمكان.</figcaption></figure>' +
            '<section class="sh-block"><div class="sh-section-title"><div class="sh-eyebrow">خدمات لا تتوقف</div><h2>٢٤ ساعة، طول الأسبوع</h2><p>الاستقبال والمعمل والأشعة شغالين ليل ونهار، بدون حجز مسبق.</p></div><div class="sh-grid sh-grid-3">' + services.map(deptCard).join('') + '</div></section>' +
            '<section class="sh-block"><div class="sh-section-title"><div class="sh-eyebrow">العيادات التخصصية</div><h2>ثماني تخصصات تحت سقف واحد</h2><p>كل عيادة ليها أيام ومواعيد ثابتة، والحجز أونلاين أو من الاستقبال.</p></div><div class="sh-grid sh-grid-4">' + clinics.map(deptCard).join('') + '</div></section>' +
            '<section class="sh-block"><div class="sh-section-title"><div class="sh-eyebrow">إزاي تحجز</div><h2>ثلاث خطوات وتكون محجوز</h2></div><ol class="sh-steps"><li><b>اختار التخصص</b><span>حدد العيادة المناسبة من ثماني تخصصات.</span></li><li><b>اختار الميعاد</b><span>المواعيد المتاحة بتظهر حسب أيام الطبيب.</span></li><li><b>استلم كود الحجز</b><span>بيظهر في الاستقبال ونظام المستشفى على طول.</span></li></ol></section>' +
            '<section class="sh-block"><div class="sh-section-title"><div class="sh-eyebrow">فريق الأطباء</div><h2>استشاريون في كل تخصص</h2></div><div class="sh-grid sh-grid-4">' +
            H.doctors.slice(0, 8).map(function (d) {
                return '<article class="sh-card sh-doctor"><div class="sh-avatar">' + esc(d.name.replace('د. ', '').slice(0, 1)) + '</div><h3 class="sh-card-title">' + d.name + '</h3><p class="sh-card-text">' + d.title + ' · ' + deptName(d.deptId) + '</p><p class="sh-card-meta">' + d.days + '</p></article>';
            }).join('') + '</div><div class="sh-inline-link"><a class="sh-textlink" href="#/doctors">كل الأطباء والمواعيد</a></div></section>' +
            '<section class="sh-block sh-contact"><div><h2 class="sh-contact-title">مستشفى ' + H.hospital.name + '</h2><p class="sh-card-text">' + H.hospital.address + '</p><p class="sh-card-text">خط ساخن: <bdi dir="ltr">' + H.hospital.hotline + '</bdi> · واتساب: <bdi dir="ltr">' + H.hospital.whatsapp + '</bdi></p></div><div class="sh-contact-actions"><a class="sh-btn sh-btn-primary" href="#/book">احجز موعد</a><a class="sh-btn" href="#/departments">الأقسام والمواعيد</a></div></section>' +
            '<p class="sh-fine">' + H.hospital.note + '</p></div>';
    }
    function departmentsView() {
        return '<div class="sh-site"><div class="sh-section-title"><div class="sh-eyebrow">الأقسام</div><h2>كل قسم بمواعيده ومكانه</h2><p>العيادات بحجز مسبق، والاستقبال والمعمل والأشعة بدون حجز.</p></div><div class="sh-grid sh-grid-3">' + H.depts.map(deptCard).join('') + '</div><p class="sh-fine">' + H.hospital.note + '</p></div>';
    }
    function doctorsView() {
        return '<div class="sh-site"><div class="sh-section-title"><div class="sh-eyebrow">الأطباء</div><h2>كل طبيب بأيامه وسعره</h2><p>اختار التخصص واعرف مين متاح إمتى.</p></div><div class="sh-grid sh-grid-3">' +
            H.doctors.map(function (d) {
                return '<article class="sh-card"><h3 class="sh-card-title">' + d.name + '</h3><p class="sh-card-text">' + d.title + ' · ' + deptName(d.deptId) + '</p><dl class="sh-mini"><div><dt>الأيام</dt><dd>' + d.days + '</dd></div><div><dt>الكشف</dt><dd>' + H.money(d.fee) + '</dd></div></dl></article>';
            }).join('') + '</div><div class="sh-inline-link"><a class="sh-btn sh-btn-primary" href="#/book">احجز مع أحد الأطباء</a></div><p class="sh-fine">' + H.hospital.note + '</p></div>';
    }
    function aboutView() {
        return '<div class="sh-site"><div class="sh-eyebrow">عن الديمو</div><h1 class="sh-hero-title">إيه اللي شغال، وإيه اللي لسه محتاج شغل</h1>' +
            '<div class="sh-two"><div class="sh-card"><h3 class="sh-card-title">شغال فعليًا</h3><ul class="sh-list">' +
            '<li>موقع تعريفي: الأقسام، الأطباء، المواعيد، وحجز أونلاين بكود.</li>' +
            '<li>الحجز بيدخل النظام على طول ويظهر في طابور الاستقبال.</li>' +
            '<li>نظام إدارة بسبع شاشات: الرئيسية، الاستقبال ٢٤ ساعة، المواعيد، المرضى، المعمل والأشعة، الموظفين، الفواتير.</li>' +
            '<li>صلاحيات لكل فئة، وكل فئة مختلفة: مدير النظام، استقبال، طبيب، معمل، أشعة، وتمريض. الشاشات والزرار بتتغير مع الدور.</li>' +
            '<li>الطبيب بيطلب تحليل أو أشعة، والمعمل أو الأشعة بيدخلوا النتيجة ويعتمدوها.</li>' +
            '<li>البيانات بتتحفظ في المتصفح على الجهاز، وزرار «إرجاع بيانات الديمو» بيرجّع كل حاجة.</li></ul></div>' +
            '<div class="sh-card"><h3 class="sh-card-title">مش موجود في الديمو</h3><ul class="sh-list">' +
            '<li>سيرفر وقاعدة بيانات مشتركة: البيانات محلية على الجهاز، مش بين الأجهزة.</li>' +
            '<li>إدارة مستخدمين حقيقية: الحسابات ثابتة، ومفيش إنشاء مستخدم أو تغيير كلمة سر أو سجل دخول.</li>' +
            '<li>ربط بالتأمين أو المعمل أو الفيزا، وطباعة إيصالات.</li>' +
            '<li>مخزون صيدلية، أسرّة وملاحظة، ورسائل واتساب أو SMS للمريض.</li>' +
            '<li>تقارير مالية شهرية مفصلة وربط بالحسابات.</li></ul></div></div>' +
            '<p class="sh-fine">' + H.hospital.note + '</p></div>';
    }
    function bookView() {
        if (booking.done) {
            var doc = H.doctors.filter(function (d) { return d.id === booking.doctorId; })[0];
            return '<div class="sh-site"><div class="sh-success"><div class="sh-success-mark">✓</div><h2>تم الحجز</h2><p>كود الحجز <b class="sh-code">' + booking.code + '</b></p>' +
                '<dl class="sh-mini"><div><dt>الطبيب</dt><dd>' + (doc ? doc.name : '') + '</dd></div><div><dt>الميعاد</dt><dd>' + H.arDay(booking.date) + ' ' + H.arDate(booking.date) + ' — ' + booking.time + '</dd></div><div><dt>الاسم</dt><dd>' + esc(booking.name) + '</dd></div></dl>' +
                '<p class="sh-card-text">الحجز ظهر في نظام المستشفى، والاستقبال يقدر يشوفه.</p><div class="sh-hero-actions">' + btn('احجز موعد تاني', 'book-again', 'sh-btn sh-btn-ghost') + '<a class="sh-btn" href="#/system">شوفه في النظام</a></div></div><p class="sh-fine">' + H.hospital.note + '</p></div>';
        }
        var deptOptions = [{ value: '', label: 'اختار التخصص' }].concat(H.depts.map(function (d) { return { value: d.id, label: d.name }; }));
        var docOptions = [{ value: '', label: booking.deptId ? 'اختار الطبيب' : 'اختار التخصص الأول' }].concat(H.doctors.filter(function (d) { return d.deptId === booking.deptId; }).map(function (d) { return { value: d.id, label: d.name + ' — ' + H.money(d.fee) }; }));
        var days = [];
        for (var i = 0; i < 7; i++) { var d0 = H.isoDate(i); days.push({ value: d0, label: H.arDay(d0) + ' ' + H.arDate(d0) }); }
        var taken = appts().filter(function (a) { return a.doctorId === booking.doctorId && a.date === booking.date && a.status !== 'ملغي'; }).map(function (a) { return a.time; });
        var chips = H.slots.map(function (s) {
            var busy = taken.indexOf(s) !== -1 || !booking.doctorId;
            return '<button type="button" class="sh-chip' + (booking.time === s ? ' is-on' : '') + '" data-act="book-slot" data-id="' + s + '"' + (busy ? ' disabled' : '') + '>' + s + '</button>';
        }).join('');
        return '<div class="sh-site"><div class="sh-section-title"><div class="sh-eyebrow">حجز أونلاين</div><h2>احجز موعد في دقيقة</h2><p>اختار التخصص والطبيب والميعاد، والحجز يظهر فورًا في نظام المستشفى.</p></div>' +
            '<div class="sh-book"><section class="sh-panel"><div class="sh-panel-head"><div><h3 class="sh-panel-title">بيانات الحجز</h3></div></div><div class="sh-form">' +
            field('التخصص', select('bk-dept', deptOptions, booking.deptId)) +
            field('الطبيب', select('bk-doc', docOptions, booking.doctorId)) +
            field('اليوم', select('bk-date', days, booking.date)) +
            field('الميعاد', '<div class="sh-chips">' + chips + '</div>') +
            field('الاسم بالكامل', '<input class="sh-input" id="bk-name" value="' + esc(booking.name) + '" placeholder="مثال: محمد أحمد علي" />') +
            field('رقم الموبايل', '<input class="sh-input" id="bk-phone" dir="ltr" value="' + esc(booking.phone) + '" placeholder="01xxxxxxxxx" />') +
            field('الشكوى (اختياري)', '<input class="sh-input" id="bk-complaint" value="' + esc(booking.complaint) + '" placeholder="مثال: متابعة ضغط" />') +
            (booking.error ? '<p class="sh-error" role="alert">' + booking.error + '</p>' : '') +
            '<button type="button" class="sh-btn sh-btn-primary" data-act="book-submit">تأكيد الحجز</button></div></section>' +
            '<aside class="sh-book-side"><div class="sh-card"><h3 class="sh-card-title">قبل ما تحجز</h3><ul class="sh-list"><li>الحجز الأونلاين للعيادات التخصصية فقط.</li><li>الاستقبال ٢٤ ساعة والمعمل والأشعة بدون حجز.</li><li>لو الميعاد مش مناسب، الاستقبال بيعدله.</li></ul></div>' +
            '<div class="sh-card"><h3 class="sh-card-title">محتاج مساعدة؟</h3><p class="sh-card-text">خط ساخن <bdi dir="ltr">' + H.hospital.hotline + '</bdi></p><p class="sh-card-text">واتساب <bdi dir="ltr">' + H.hospital.whatsapp + '</bdi></p></div></aside></div>' +
            '<p class="sh-fine">' + H.hospital.note + '</p></div>';
    }
    /* ---- system views, router and handlers are appended below ---- */

    /* ---------- management system ---------- */
    var loginError = '';
    var views = [
        { id: 'dashboard', name: 'الرئيسية', cap: 'screen.dashboard' },
        { id: 'reception', name: 'الاستقبال ٢٤ ساعة', cap: 'screen.reception' },
        { id: 'appointments', name: 'المواعيد', cap: 'screen.appointments' },
        { id: 'patients', name: 'المرضى', cap: 'screen.patients' },
        { id: 'diagnostics', name: 'المعمل والأشعة', cap: 'screen.diagnostics' },
        { id: 'staff', name: 'الموظفين', cap: 'screen.staff' },
        { id: 'billing', name: 'الفواتير', cap: 'screen.billing' }
    ];

    function loginView() {
        var rows = H.accounts.map(function (a) {
            return '<button type="button" class="sh-demo-row" data-act="fill-demo" data-u="' + a.username + '" data-p="' + a.pin + '"><b>' + H.roleLabel[a.role] + '</b><span dir="ltr">' + a.username + ' / ' + a.pin + '</span><em>' + a.name + '</em></button>';
        }).join('');
        return '<div class="sh-login"><div class="sh-login-card"><div class="sh-eyebrow">نظام إدارة المستشفى</div>' +
            '<h2 class="sh-login-title">' + H.hospital.fullName + '</h2>' +
            '<p class="sh-login-sub">سجّل دخول بحسابك. كل فئة ليها صلاحيات مختلفة عن التانية.</p>' +
            '<div class="sh-form sh-login-form">' +
            field('اسم المستخدم', '<input class="sh-input" id="login-u" dir="ltr" placeholder="admin" autocomplete="off" />') +
            field('الرقم السري', '<input class="sh-input" id="login-p" type="password" dir="ltr" placeholder="••••" />') +
            (loginError ? '<p class="sh-error" role="alert">' + loginError + '</p>' : '') +
            '<button type="button" class="sh-btn sh-btn-primary" data-act="login">دخول</button></div>' +
            '<div class="sh-demo-accounts"><div class="sh-demo-title">حسابات التجربة (اضغط تملأ البيانات)</div>' + rows + '</div>' +
            '<p class="sh-fine">الحسابات دي للتجربة بس، ومفيش قاعدة مستخدمين حقيقية ولا تشفير في الديمو.</p></div></div>';
    }

    function appBar() {
        var navItems = views.filter(function (v) { return can(v.cap); }).map(function (v) {
            return '<button type="button" class="sh-navitem' + (view === v.id ? ' is-on' : '') + '" data-act="go" data-id="' + v.id + '">' + v.name + '</button>';
        }).join('');
        return '<div class="sh-app"><div class="sh-app-bar"><div class="sh-app-id"><span class="sh-app-mark">✚</span><div><div class="sh-app-name">' + H.hospital.name + ' — النظام</div>' +
            '<div class="sh-app-role">' + session.name + ' · ' + H.roleLabel[session.role] + '</div></div></div>' +
            '<div class="sh-app-tools">' + (can('demo.reset') ? '<button type="button" class="sh-btn sh-btn-sm sh-btn-ghost" data-act="reset">إرجاع بيانات الديمو</button>' : '') +
            '<button type="button" class="sh-btn sh-btn-sm" data-act="logout">خروج</button></div></div>' +
            '<p class="sh-perms"><b>' + H.roleLabel[session.role] + '</b> · ' + H.roleSummary[session.role] + '</p>' +
            '<nav class="sh-app-nav">' + navItems + '</nav><div class="sh-app-body">';
    }

    function dashboardView() {
        var today = H.isoDate(0);
        var todays = appts().filter(function (a) { return a.date === today; });
        var waiting = todays.filter(function (a) { return a.status === 'منتظر'; }).length;
        var labsOpen = labs().filter(function (l) { return l.status !== 'جاهز'; });
        var radsOpen = rads().filter(function (r) { return r.status !== 'جاهز'; });
        var collected = 0, due = 0;
        invoices().forEach(function (i) {
            var sum = i.items.reduce(function (s, x) { return s + x.amount; }, 0);
            if (i.paid) collected += sum; else due += sum;
        });
        var moneyStat = can('screen.billing')
            ? stat('محصل', H.money(collected), 'متأخر ' + H.money(due))
            : stat('ملفات المرضى', patients().length, 'للقراءة');
        var rows = todays.slice().sort(function (a, b) { return a.time.localeCompare(b.time); }).map(function (a) {
            return '<tr><td data-label="المريض">' + patientName(a.patientId) + '</td><td data-label="الطبيب">' + doctorName(a.doctorId) + '</td><td data-label="الميعاد">' + a.time + '</td><td data-label="المصدر">' + a.source + '</td><td data-label="الحالة">' + badge(a.status) + '</td></tr>';
        });
        var labList = labsOpen.slice(0, 5).map(function (l) { return '<li><b>' + patientName(l.patientId) + '</b> — ' + l.test + ' ' + badge(l.status) + '</li>'; }).join('');
        var radList = radsOpen.slice(0, 5).map(function (r) { return '<li><b>' + patientName(r.patientId) + '</b> — ' + r.study + ' ' + badge(r.status) + '</li>'; }).join('');
        return '<div class="sh-stats">' + stat('مواعيد اليوم', todays.length, waiting + ' منتظر') + stat('في المعمل', labsOpen.length, 'طلبات مفتوحة') + stat('في الأشعة', radsOpen.length, 'طلبات مفتوحة') + moneyStat + '</div>' +
            panel('طابور اليوم', H.arDay(today) + ' ' + H.arDate(today), '', table(['المريض', 'الطبيب', 'الميعاد', 'المصدر', 'الحالة'], rows)) +
            '<div class="sh-two">' + panel('طلبات معمل مفتوحة', '', '', labList ? '<ul class="sh-list">' + labList + '</ul>' : '<p class="sh-empty">كل تحاليل اليوم خلصت.</p>') +
            panel('طلبات أشعة مفتوحة', '', '', radList ? '<ul class="sh-list">' + radList + '</ul>' : '<p class="sh-empty">كل أشعة اليوم خلصت.</p>') + '</div>';
    }

    function patientsView() {
        var list = patients().filter(function (p) { return (p.name + ' ' + p.phone + ' ' + p.mrn).indexOf(patientQuery.trim()) !== -1; });
        var rows = list.map(function (p) {
            return '<tr><td data-label="رقم الملف">' + p.mrn + '</td><td data-label="الاسم">' + p.name + '</td><td data-label="السن">' + (p.age || '—') + '</td><td data-label="الموبايل"><span dir="ltr">' + p.phone + '</span></td><td data-label="الفصيلة">' + p.blood + '</td><td data-label="ملاحظة">' + p.note + '</td></tr>';
        });
        var form = openPatient ? '<div class="sh-form sh-form-inline">' +
            field('الاسم', '<input class="sh-input" id="np-name" />') +
            field('الموبايل', '<input class="sh-input" id="np-phone" dir="ltr" />') +
            field('السن', '<input class="sh-input" id="np-age" inputmode="numeric" />') +
            field('ملاحظات', '<input class="sh-input" id="np-note" />') +
            '<button type="button" class="sh-btn sh-btn-primary" data-act="patient-add">حفظ الملف</button></div>' : '';
        return panel('ملفات المرضى', list.length + ' ملف', can('patient.create') ? btn(openPatient ? 'إغلاق' : 'مريض جديد', 'toggle-patient', 'sh-btn sh-btn-primary sh-btn-sm') : '',
            form + (msg ? '<p class="sh-ok" role="status">' + msg + '</p>' : '') +
            field('بحث بالاسم أو الرقم أو رقم الملف', '<input class="sh-input" id="patient-q" value="' + esc(patientQuery) + '" placeholder="اكتب للبحث" />') +
            table(['رقم الملف', 'الاسم', 'السن', 'الموبايل', 'الفصيلة', 'ملاحظة'], rows));
    }

    function appointmentsView() {
        var list = appts().filter(function (a) { return a.date === apptDay; }).sort(function (a, b) { return a.time.localeCompare(b.time); });
        var rows = list.map(function (a) {
            var own = !session.doctorId || a.doctorId === session.doctorId;
            var acts = '';
            if (own && a.status === 'منتظر' && can('appt.start')) acts += btn('بدء الكشف', 'appt-start', 'sh-btn sh-btn-sm', 'data-id="' + a.id + '"');
            if (own && a.status === 'داخل الكشف' && can('appt.finish')) acts += btn('إنهاء', 'appt-finish', 'sh-btn sh-btn-sm', 'data-id="' + a.id + '"');
            if (a.status !== 'ملغي' && a.status !== 'انتهى' && can('appt.cancel')) acts += btn('إلغاء', 'appt-cancel', 'sh-btn sh-btn-sm sh-btn-ghost', 'data-id="' + a.id + '"');
            if (!own) acts += '<span class="sh-muted">طبيب آخر</span>';
            return '<tr><td data-label="الميعاد">' + a.time + '</td><td data-label="المريض">' + patientName(a.patientId) + '</td><td data-label="الطبيب">' + doctorName(a.doctorId) + '</td><td data-label="الحالة">' + badge(a.status) + '</td><td data-label="إجراء"><div class="sh-actions">' + acts + '</div></td></tr>';
        });
        var dayChips = [0, 1, 2].map(function (i) {
            var d = H.isoDate(i);
            var label = i === 0 ? 'النهاردة' : i === 1 ? 'بكرة' : H.arDay(d);
            return '<button type="button" class="sh-chip' + (apptDay === d ? ' is-on' : '') + '" data-act="appt-day" data-id="' + d + '">' + label + '</button>';
        }).join('');
        var form = openAppt ? '<div class="sh-form sh-form-inline">' +
            field('المريض', select('na-patient', [{ value: '', label: 'اختار' }].concat(patients().map(function (p) { return { value: p.id, label: p.name + ' — ' + p.mrn }; })), '')) +
            field('الطبيب', select('na-doctor', [{ value: '', label: 'اختار' }].concat(H.doctors.map(function (d) { return { value: d.id, label: d.name + ' — ' + deptName(d.deptId) }; })), '')) +
            field('الميعاد', select('na-time', [{ value: '', label: 'اختار' }].concat(H.slots.map(function (s) { return { value: s, label: s }; })), '')) +
            '<button type="button" class="sh-btn sh-btn-primary" data-act="appt-add">تسجيل</button></div>' : '';
        return panel('المواعيد', list.length + ' موعد في ' + H.arDay(apptDay) + ' ' + H.arDate(apptDay), can('appt.create') ? btn(openAppt ? 'إغلاق' : 'موعد جديد', 'toggle-appt', 'sh-btn sh-btn-primary sh-btn-sm') : '',
            '<div class="sh-chips">' + dayChips + '</div>' + form + (msg ? '<p class="sh-ok" role="status">' + msg + '</p>' : '') +
            table(['الميعاد', 'المريض', 'الطبيب', 'الحالة', 'إجراء'], rows));
    }


    function receptionView() {
        var today = H.isoDate(0);
        var walk = appts().filter(function (a) { return a.date === today && a.source === 'استقبال ٢٤ ساعة'; });
        var rows = walk.slice().sort(function (a, b) { return b.time.localeCompare(a.time); }).map(function (a) {
            var acts = '';
            if (a.status === 'منتظر' && can('appt.start')) acts += btn('دخول', 'appt-start', 'sh-btn sh-btn-sm', 'data-id="' + a.id + '"');
            if (a.status === 'داخل الكشف' && can('appt.finish')) acts += btn('إنهاء', 'appt-finish', 'sh-btn sh-btn-sm', 'data-id="' + a.id + '"');
            if (!acts) acts = '<span class="sh-muted">قراءة فقط</span>';
            return '<tr><td data-label="الوقت">' + a.time + '</td><td data-label="المريض">' + patientName(a.patientId) + '</td><td data-label="الطبيب">' + doctorName(a.doctorId) + '</td><td data-label="الشكوى">' + a.complaint + '</td><td data-label="الحالة">' + badge(a.status) + '</td><td data-label="إجراء"><div class="sh-actions">' + acts + '</div></td></tr>';
        });
        var form = can('reception.checkin') ? '<div class="sh-form sh-form-inline">' +
            field('المريض', select('ci-patient', [{ value: '', label: 'اختار' }].concat(patients().map(function (p) { return { value: p.id, label: p.name + ' — ' + p.mrn }; })), '')) +
            field('القسم', select('ci-dept', [{ value: 'rec-int', label: 'باطنة ٢٤ ساعة' }, { value: 'rec-ent', label: 'أنف وأذن ٢٤ ساعة' }], 'rec-int')) +
            field('الشكوى', '<input class="sh-input" id="ci-complaint" />') +
            '<button type="button" class="sh-btn sh-btn-primary" data-act="checkin">تسجيل الوصول</button></div>' : '';
        return '<div class="sh-stats">' + stat('حالات الاستقبال اليوم', walk.length, 'باطنة وأنف وأذن') +
            stat('منتظرين دلوقتي', walk.filter(function (a) { return a.status === 'منتظر'; }).length) +
            stat('تحت الكشف', walk.filter(function (a) { return a.status === 'داخل الكشف'; }).length) + stat('الحالة', '٢٤ ساعة', 'الوردية شغالة') + '</div>' +
            panel('تسجيل وصول', 'الاستقبال بيشتغل ٢٤ ساعة، باطنة وأنف وأذن.', '', form + (msg ? '<p class="sh-ok" role="status">' + msg + '</p>' : '')) +
            panel('طابور الاستقبال', 'الأحدث فوق', '', table(['الوقت', 'المريض', 'الطبيب', 'الشكوى', 'الحالة', 'إجراء'], rows));
    }

    function diagnosticsView() {
        var canLab = can('diag.lab.view'), canRad = can('diag.rad.view');
        var active = (canLab && canRad) ? diagTab : (canLab ? 'lab' : 'rad');
        var stats = '';
        if (canLab) stats += stat('تحاليل مفتوحة', labs().filter(function (l) { return l.status !== 'جاهز'; }).length) + stat('تحاليل جاهزة', labs().filter(function (l) { return l.status === 'جاهز'; }).length);
        if (canRad) stats += stat('أشعة مفتوحة', rads().filter(function (r) { return r.status !== 'جاهز'; }).length) + stat('أشعة جاهزة', rads().filter(function (r) { return r.status === 'جاهز'; }).length);
        var tabs = (canLab && canRad) ? '<div class="sh-chips"><button type="button" class="sh-chip' + (active === 'lab' ? ' is-on' : '') + '" data-act="diag-tab" data-id="lab">المعمل</button><button type="button" class="sh-chip' + (active === 'rad' ? ' is-on' : '') + '" data-act="diag-tab" data-id="rad">الأشعة</button></div>' : '';
        var html = '<div class="sh-stats">' + stats + '</div>' + tabs;
        if (active === 'lab' && canLab) {
            var orderForm = can('lab.order') ? '<div class="sh-form sh-form-inline">' +
                field('المريض', select('or-patient', [{ value: '', label: 'اختار' }].concat(patients().map(function (p) { return { value: p.id, label: p.name + ' — ' + p.mrn }; })), '')) +
                field('التحليل', select('or-test', [{ value: '', label: 'اختار' }].concat(H.labTests.map(function (t) { return { value: t, label: t }; })), '')) +
                '<button type="button" class="sh-btn sh-btn-primary" data-act="order-lab">طلب تحليل</button></div>' : '';
            var rows = labs().map(function (l) {
                var acts = '';
                if (can('lab.start') && l.status === 'مطلوب') acts += btn('بدء السحب', 'lab-start', 'sh-btn sh-btn-sm', 'data-id="' + l.id + '"');
                acts += can('lab.result') ? btn('حفظ واعتماد', 'lab-save', 'sh-btn sh-btn-sm sh-btn-primary', 'data-id="' + l.id + '"') : '<span class="sh-muted">قراءة فقط</span>';
                return '<tr><td data-label="المريض">' + patientName(l.patientId) + '</td><td data-label="التحليل">' + l.test + '</td><td data-label="الطبيب">' + doctorName(l.doctorId) + '</td><td data-label="الحالة">' + badge(l.status) + '</td>' +
                    '<td data-label="النتيجة"><input class="sh-input sh-input-sm" id="res-' + l.id + '" value="' + esc(l.result || '') + '"' + (can('lab.result') ? '' : ' disabled') + ' placeholder="' + (can('lab.result') ? 'اكتب النتيجة' : '—') + '" /></td>' +
                    '<td data-label="إجراء"><div class="sh-actions">' + acts + '</div></td></tr>';
            });
            html += panel('طلبات التحاليل', can('lab.result') ? 'النتيجة بتظهر في الملف فور اعتمادها.' : 'قراءة فقط — إدخال النتائج من صلاحيات المعمل.', '', orderForm + (msg ? '<p class="sh-ok" role="status">' + msg + '</p>' : '') + table(['المريض', 'التحليل', 'الطبيب', 'الحالة', 'النتيجة', 'إجراء'], rows));
        }
        if (active === 'rad' && canRad) {
            var orderForm2 = can('rad.order') ? '<div class="sh-form sh-form-inline">' +
                field('المريض', select('or-patient', [{ value: '', label: 'اختار' }].concat(patients().map(function (p) { return { value: p.id, label: p.name + ' — ' + p.mrn }; })), '')) +
                field('الفحص', select('or-test', [{ value: '', label: 'اختار' }].concat(H.radStudies.map(function (t) { return { value: t, label: t }; })), '')) +
                '<button type="button" class="sh-btn sh-btn-primary" data-act="order-rad">طلب أشعة</button></div>' : '';
            var rows2 = rads().map(function (r) {
                var acts = '';
                if (can('rad.start') && r.status === 'مطلوب') acts += btn('بدء التصوير', 'rad-start', 'sh-btn sh-btn-sm', 'data-id="' + r.id + '"');
                acts += can('rad.result') ? btn('حفظ واعتماد', 'rad-save', 'sh-btn sh-btn-sm sh-btn-primary', 'data-id="' + r.id + '"') : '<span class="sh-muted">قراءة فقط</span>';
                return '<tr><td data-label="المريض">' + patientName(r.patientId) + '</td><td data-label="الفحص">' + r.study + '</td><td data-label="الطبيب">' + doctorName(r.doctorId) + '</td><td data-label="الحالة">' + badge(r.status) + '</td>' +
                    '<td data-label="التقرير"><input class="sh-input sh-input-sm" id="res-' + r.id + '" value="' + esc(r.report || '') + '"' + (can('rad.result') ? '' : ' disabled') + ' placeholder="' + (can('rad.result') ? 'اكتب التقرير' : '—') + '" /></td>' +
                    '<td data-label="إجراء"><div class="sh-actions">' + acts + '</div></td></tr>';
            });
            html += panel('طلبات الأشعة', can('rad.result') ? 'التقرير بيترفق بالملف بعد الاعتماد.' : 'قراءة فقط — كتابة التقارير من صلاحيات الأشعة.', '', orderForm2 + (msg ? '<p class="sh-ok" role="status">' + msg + '</p>' : '') + table(['المريض', 'الفحص', 'الطبيب', 'الحالة', 'التقرير', 'إجراء'], rows2));
        }
        return html;
    }

    function staffView() {
        var roles = ['all', 'طبيب', 'تمريض', 'إداري', 'فني معمل', 'فني أشعة'];
        var list = staff().filter(function (s) { return staffRole === 'all' || s.role === staffRole; });
        var payroll = staff().filter(function (s) { return s.active; }).reduce(function (sum, s) { return sum + s.salary; }, 0);
        var chips = roles.map(function (r) {
            return '<button type="button" class="sh-chip' + (staffRole === r ? ' is-on' : '') + '" data-act="staff-role" data-id="' + r + '">' + (r === 'all' ? 'الكل' : r) + '</button>';
        }).join('');
        var rows = list.map(function (s) {
            return '<tr><td data-label="الاسم">' + s.name + '</td><td data-label="الوظيفة">' + s.role + '</td><td data-label="الوحدة">' + s.unit + '</td><td data-label="الوردية">' + s.shift + '</td><td data-label="الموبايل"><span dir="ltr">' + s.phone + '</span></td><td data-label="الراتب">' + H.money(s.salary) + '</td>' +
                '<td data-label="الحالة"><span class="sh-badge sh-badge-' + (s.active ? 'ok' : 'off') + '">' + (s.active ? 'على العمل' : 'موقوف') + '</span></td>' +
                '<td data-label="إجراء">' + (can('staff.toggle') ? btn(s.active ? 'إيقاف' : 'تفعيل', 'staff-toggle', 'sh-btn sh-btn-sm sh-btn-ghost', 'data-id="' + s.id + '"') : '<span class="sh-muted">—</span>') + '</td></tr>';
        });
        return '<div class="sh-stats">' + stat('إجمالي الموظفين', staff().length) + stat('على رأس العمل', staff().filter(function (s) { return s.active; }).length) + stat('تمريض', staff().filter(function (s) { return s.role === 'تمريض'; }).length) + stat('بند الرواتب', H.money(payroll), 'شهري') + '</div>' +
            panel('ملفات الموظفين', 'أطباء، تمريض، إداريين، وفنيين.', '', '<div class="sh-chips">' + chips + '</div>' + table(['الاسم', 'الوظيفة', 'الوحدة', 'الوردية', 'الموبايل', 'الراتب', 'الحالة', 'إجراء'], rows));
    }

    function billingView() {
        var all = invoices();
        var total = 0, paid = 0;
        all.forEach(function (i) {
            var sum = i.items.reduce(function (s, x) { return s + x.amount; }, 0);
            total += sum; if (i.paid) paid += sum;
        });
        var rows = all.map(function (i) {
            var sum = i.items.reduce(function (s, x) { return s + x.amount; }, 0);
            var act = i.paid ? '<span class="sh-muted">—</span>' : (can('invoice.collect') ? btn('تحصيل', 'pay', 'sh-btn sh-btn-sm sh-btn-primary', 'data-id="' + i.id + '"') : '<span class="sh-muted">قراءة فقط</span>');
            return '<tr><td data-label="المريض">' + patientName(i.patientId) + '</td><td data-label="التاريخ">' + i.date + '</td><td data-label="البنود">' + i.items.map(function (x) { return x.label + ' (' + x.amount + ')'; }).join(' + ') + '</td><td data-label="الإجمالي">' + H.money(sum) + '</td>' +
                '<td data-label="الحالة"><span class="sh-badge sh-badge-' + (i.paid ? 'done' : 'wait') + '">' + (i.paid ? 'مدفوع' : 'غير مدفوع') + '</span></td><td data-label="إجراء">' + act + '</td></tr>';
        });
        return '<div class="sh-stats">' + stat('إجمالي الفواتير', H.money(total)) + stat('محصل', H.money(paid)) + stat('متأخر', H.money(total - paid)) + stat('عدد الفواتير', all.length) + '</div>' +
            panel('الفواتير', 'كل فاتورة بتجمع الكشف والتحاليل والأشعة للمريض.', '', table(['المريض', 'التاريخ', 'البنود', 'الإجمالي', 'الحالة', 'إجراء'], rows));
    }

    function systemView() {
        if (!session) return loginView();
        var current = views.filter(function (v) { return v.id === view; })[0];
        var body;
        if (!current || !can(current.cap)) {
            body = panel('مش مسموح', 'الشاشة دي مش من صلاحيات دورك', '', '<p class="sh-card-text">اختار شاشة من الشاشات المتاحة ليك فوق، أو سجّل خروج وادخل بحساب تاني.</p>');
        } else if (view === 'dashboard') body = dashboardView();
        else if (view === 'reception') body = receptionView();
        else if (view === 'appointments') body = appointmentsView();
        else if (view === 'patients') body = patientsView();
        else if (view === 'diagnostics') body = diagnosticsView();
        else if (view === 'staff') body = staffView();
        else body = billingView();
        return appBar() + body + '</div><p class="sh-fine">' + H.hospital.note + '</p></div>';
    }

    function render() {
        var path = (location.hash.replace('#', '') || '/').split('?')[0];
        var inner;
        if (path.indexOf('/system') === 0) inner = brand() + siteNav() + systemView();
        else if (path === '/departments') inner = brand() + siteNav() + departmentsView();
        else if (path === '/doctors') inner = brand() + siteNav() + doctorsView();
        else if (path === '/book') inner = brand() + siteNav() + bookView();
        else if (path === '/about') inner = brand() + siteNav() + aboutView();
        else inner = brand() + siteNav() + homeView();
        document.getElementById('app').innerHTML = '<div class="sh-shell">' + inner +
            '<p class="sh-closing">ديمو لمستشفى ' + H.hospital.name + '. البيانات تجريبية وبتتحفظ على جهازك فقط، والحجز هنا مش بيلزم المستشفى بأي موعد حقيقي.</p></div>';
    }

    function val(id) { var el = document.getElementById(id); return el ? el.value : ''; }

    document.addEventListener('click', function (e) {
        var el = e.target.closest ? e.target.closest('[data-act]') : null;
        if (!el) return;
        var act = el.getAttribute('data-act');
        var id = el.getAttribute('data-id');
        msg = '';
        if (act === 'fill-demo') {
            document.getElementById('login-u').value = el.getAttribute('data-u');
            document.getElementById('login-p').value = el.getAttribute('data-p');
            return;
        }
        if (act === 'login') {
            var u = val('login-u').trim().toLowerCase(), p = val('login-p').trim();
            var acc = H.accounts.filter(function (a) { return a.username === u && a.pin === p; })[0];
            if (!acc) { loginError = 'اسم المستخدم أو الرقم السري غلط. اختار حساب من حسابات التجربة تحت.'; render(); return; }
            loginError = ''; session = acc; view = 'dashboard';
            views.some(function (v) { if (H.allowed(acc.role, v.cap)) { view = v.id; return true; } return false; });
            render(); return;
        }
        if (act === 'logout') { session = null; render(); return; }
        if (act === 'go') { view = id; render(); return; }
        if (act === 'diag-tab') { diagTab = id; render(); return; }
        if (act === 'appt-day') { apptDay = id; render(); return; }
        if (act === 'staff-role') { staffRole = id; render(); return; }
        if (act === 'toggle-patient') { openPatient = !openPatient; render(); return; }
        if (act === 'toggle-appt') { openAppt = !openAppt; render(); return; }
        if (act === 'appt-start' || act === 'appt-finish' || act === 'appt-cancel') {
            var st = act === 'appt-start' ? 'داخل الكشف' : act === 'appt-finish' ? 'انتهى' : 'ملغي';
            saved.apptStatus[id] = st; save(); render(); return;
        }
        if (act === 'patient-add') {
            var name = val('np-name').trim(), phone = val('np-phone').trim();
            if (name.length < 4) { msg = 'الاسم قصير.'; render(); return; }
            if (phone.replace(/\D/g, '').length < 8) { msg = 'رقم الموبايل غير صحيح.'; render(); return; }
            saved.patients.unshift({ id: 'p-' + Date.now(), mrn: 'MR-' + (1054 + patients().length), name: name, age: Number(val('np-age')) || 0, gender: 'ذكر', phone: phone, blood: '—', note: val('np-note').trim() || 'ملف جديد من الاستقبال' });
            save(); openPatient = false; msg = 'تم فتح ملف جديد.'; render(); return;
        }
        if (act === 'appt-add') {
            var pid = val('na-patient'), did = val('na-doctor'), tm = val('na-time');
            if (!pid || !did || !tm) { msg = 'اختار المريض والطبيب والميعاد.'; render(); return; }
            var clash = appts().some(function (a) { return a.doctorId === did && a.date === apptDay && a.time === tm && a.status !== 'ملغي'; });
            if (clash) { msg = 'الميعاد محجوز لنفس الطبيب.'; render(); return; }
            var doc = H.doctors.filter(function (d) { return d.id === did; })[0];
            saved.appts.unshift({ id: 'a-' + Date.now(), patientId: pid, doctorId: did, date: apptDay, time: tm, status: 'منتظر', source: doc && doc.deptId.indexOf('rec-') === 0 ? 'استقبال ٢٤ ساعة' : 'عيادة', complaint: 'حجز من الاستقبال' });
            save(); openAppt = false; msg = 'تم تسجيل الموعد.'; render(); return;
        }
        if (act === 'checkin') {
            var cpid = val('ci-patient');
            if (!cpid) { msg = 'اختار المريض الأول.'; render(); return; }
            var dept = val('ci-dept');
            var cdoc = H.doctors.filter(function (d) { return d.deptId === dept; })[0];
            var now = new Date();
            var t = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
            saved.appts.unshift({ id: 'a-' + Date.now(), patientId: cpid, doctorId: cdoc ? cdoc.id : 'd9', date: H.isoDate(0), time: t, status: 'منتظر', source: 'استقبال ٢٤ ساعة', complaint: val('ci-complaint').trim() || 'وصول للاستقبال' });
            save(); msg = 'تم تسجيل الوصول وحجز مكان في الطابور.'; render(); return;
        }
        if (act === 'lab-start') { saved.labs[id] = 'جاري'; save(); render(); return; }
        if (act === 'rad-start') { saved.rads[id] = 'جاري'; save(); render(); return; }
        if (act === 'lab-save') { saved.labs[id] = 'جاهز'; saved.labResults[id] = val('res-' + id) || 'تم'; save(); render(); return; }
        if (act === 'rad-save') { saved.rads[id] = 'جاهز'; saved.radReports[id] = val('res-' + id) || 'تم'; save(); render(); return; }
        if (act === 'order-lab' || act === 'order-rad') {
            var opid = val('or-patient'), otest = val('or-test');
            if (!opid || !otest) { msg = 'اختار المريض والفحص.'; render(); return; }
            if (act === 'order-lab') saved.newLabs.unshift({ id: 'l-' + Date.now(), patientId: opid, doctorId: session.doctorId || 'd1', test: otest, date: H.isoDate(0), status: 'مطلوب', result: '', price: 0 });
            else saved.newRads.unshift({ id: 'r-' + Date.now(), patientId: opid, doctorId: session.doctorId || 'd1', study: otest, date: H.isoDate(0), status: 'مطلوب', report: '', price: 0 });
            save(); msg = 'الطلب اتبعت.'; render(); return;
        }
        if (act === 'pay') { saved.paid.push(id); save(); render(); return; }
        if (act === 'staff-toggle') {
            var ix = saved.staffOff.indexOf(id);
            if (ix === -1) saved.staffOff.push(id); else saved.staffOff.splice(ix, 1);
            save(); render(); return;
        }
        if (act === 'reset') { saved = blank(); save(); msg = ''; render(); return; }
        if (act === 'book-slot') { booking.time = id; render(); return; }
        if (act === 'book-again') { booking = { deptId: '', doctorId: '', date: H.isoDate(0), time: '', name: '', phone: '', complaint: '', error: '', done: '', code: '' }; render(); return; }
        if (act === 'book-submit') {
            booking.name = val('bk-name'); booking.phone = val('bk-phone'); booking.complaint = val('bk-complaint');
            if (!booking.deptId) { booking.error = 'اختار التخصص الأول.'; render(); return; }
            if (!booking.doctorId) { booking.error = 'اختار الطبيب.'; render(); return; }
            if (!booking.time) { booking.error = 'اختار ميعاد من المتاح.'; render(); return; }
            if (booking.name.trim().length < 4) { booking.error = 'اكتب الاسم بالكامل (٤ حروف على الأقل).'; render(); return; }
            if (booking.phone.replace(/\D/g, '').length < 8) { booking.error = 'اكتب رقم موبايل صحيح.'; render(); return; }
            var existing = patients().filter(function (p) { return p.phone.replace(/\D/g, '') === booking.phone.replace(/\D/g, ''); })[0];
            var pid2 = existing ? existing.id : 'p-' + Date.now();
            if (!existing) saved.patients.unshift({ id: pid2, mrn: 'MR-' + (1054 + patients().length), name: booking.name.trim(), age: 0, gender: 'ذكر', phone: booking.phone.trim(), blood: '—', note: 'ملف جديد من الحجز الأونلاين' });
            var newId = 'a-' + Date.now();
            saved.appts.unshift({ id: newId, patientId: pid2, doctorId: booking.doctorId, date: booking.date, time: booking.time, status: 'منتظر', source: 'عيادة', complaint: booking.complaint.trim() || 'حجز أونلاين' });
            save();
            booking.done = true; booking.code = String(newId).slice(-6); booking.error = '';
            render(); return;
        }
    });

    document.addEventListener('change', function (e) {
        var t = e.target;
        if (t.id === 'bk-dept') { booking.deptId = t.value; booking.doctorId = ''; booking.time = ''; render(); }
        else if (t.id === 'bk-doc') { booking.doctorId = t.value; booking.time = ''; render(); }
        else if (t.id === 'bk-date') { booking.date = t.value; booking.time = ''; render(); }
    });

    document.addEventListener('input', function (e) {
        var t = e.target;
        if (t.id === 'bk-name') booking.name = t.value;
        else if (t.id === 'bk-phone') booking.phone = t.value;
        else if (t.id === 'bk-complaint') booking.complaint = t.value;
        else if (t.id === 'patient-q') {
            patientQuery = t.value; render();
            var el = document.getElementById('patient-q');
            if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (err) { } }
        }
    });

    window.addEventListener('hashchange', function () { msg = ''; render(); });
    render();

})();
