/* Every page of the office, rendered from the same data the File version used. */
(function () {
    'use strict';
    var D = window.OFFICE_DATA;
    var U = window.OFFICE_UI;
    var icon = U.icon, esc = U.esc, txt = U.txt, bdi = U.bdi, chip = U.chip, legend = U.legend, bar = U.bar, header = U.header, group = U.group, closing = U.closing, replyButton = U.replyButton, replyPicker = U.replyPicker;
    /* the same chip, but tagged so the live poller can rewrite it in place */
    function liveChip(label, tone) {
        return String(chip(label, tone)).replace('<span ', '<span data-chip data-tone="' + esc(tone || '') + '" ');
    }
    var ar = D.arabicDigits;
    var V = {};

    function personStateOf(name) { return D.personState[name] || { state: 'ready', last: 'مفيش سجل في الذاكرة.' }; }

    /* كلمة حالة الأداة من سجل القياس (نسخة ٢) تحت اسمها في فريق الشغل. */
    function toolState(name) {
        var ts = D.toolStatus && D.toolStatus[name];
        if (!ts) { return ''; }
        var color = ts.s === 'شغالة' ? '#0f7b4f' : (ts.s === 'لسه' ? '#0b6ea8' : (ts.s === 'موقوفة' ? '#b45309' : '#b3261e'));
        return '<span style="display:block;font-size:9px;line-height:1.2;margin-top:2px;color:' + color + '">' + esc(ts.s) + '</span>';
    }

    /* صفحة الأداة: الاسم ← الحالة ← الدور ← الحساب ← بتعمل إيه ← الحد المجاني ← آخر حاجة ← وقتها ← افتح ← رجوع.
       أي حقل مش موجود في البيانات بيتكتب «—» ومش بيتخمّن. */
    function field(label, value) {
        return '<div class="tool-row" dir="rtl"><span class="tool-label">' + esc(label) + '</span>' +
            '<span class="tool-value" dir="rtl">' + (value ? bdi(value) : '<span class="tool-empty">—</span>') + '</span></div>';
    }

    function checksField(person) {
        if (!person.checks || !person.checks.length) { return ''; }
        return '<div class="tool-row" dir="rtl"><span class="tool-label">بيفحص إيه</span>' +
            '<ul class="tool-checks">' + person.checks.map(function (c) { return '<li>' + bdi(c) + '</li>'; }).join('') + '</ul></div>';
    }

    function toolCard(person, backHref) {
        var st = personStateOf(person.name);
        var accounts = (person.accounts || []).map(function (a) {
            return '<li class="tool-acc" dir="rtl"><b>' + bdi(a.n) + '</b><span dir="rtl">' + bdi(a.state) + '</span></li>';
        }).join('');
        var back = backHref
            ? '<a class="office-solo-back" href="' + esc(backHref) + '">رجوع للمكتب</a>'
            : '<button type="button" class="office-solo-back" data-solo-back>رجوع للمكتب</button>';
        return '<div class="office-solo tool-card" dir="rtl">' +
            '<div class="tool-head"><h2 class="tool-name">' + bdi(person.name) + '</h2>' +
            (person.chip ? chip(person.chip.label, person.chip.tone) : legend(D.stateLabels[st.state], st.state)) + '</div>' +
            field('الدور', person.role) +
            '<div class="tool-row" dir="rtl"><span class="tool-label">الحساب</span>' +
            (accounts ? '<ul class="tool-accs">' + accounts + '</ul>' : '<span class="tool-value"><span class="tool-empty">—</span></span>') + '</div>' +
            field('بتعمل إيه', person.line) +
            field('الحد المجاني', person.limit) +
            checksField(person) +
            field('آخر حاجة', st.last) +
            field('وقتها', person.lastAt ? U.fmtDateTime(person.lastAt) : '') +
            (person.url ? '<a class="tool-open" href="' + esc(person.url) + '" target="_blank" rel="noopener noreferrer">افتح الأداة</a>' : '') +
            back +
            '</div>';
    }

    /* ---------- the office on one screen ---------- */
    V.screen = function () {
        var counts = { working: 0, waiting: 0, ready: 0, stopped: 0 };
        D.departments.forEach(function (d) {
            d.people.forEach(function (p) { counts[personStateOf(p.name).state] += 1; });
        });
        var links = [
            ['/videos', 'الفيديوهات'], ['/tasks', 'المهام'], ['/log', 'السجل'], ['/projects', 'مشاريع'],
            ['/site-team', 'الموقع'], ['/tools', 'أدوات الفيديو'], ['/numbers', 'الأرقام'], ['/live', 'المباشر']
        ].map(function (pair) {
            return '<a href="' + OFFICE_BASE + pair[0] + '" class="office-screen-link">' + esc(pair[1]) + '</a>';
        }).join('');

        var clusters = D.departments.map(function (d) {
            var nodes = d.people.map(function (p) {
                var st = personStateOf(p.name);
                return '<button type="button" class="office-node is-' + st.state + '" data-person="' + esc(p.name) + '" data-dept="' + esc(d.id) + '" aria-label="' + esc(p.name + ' — ' + D.stateLabels[st.state]) + '">' +
                    '<span class="office-node-circle">' + icon(U.PERSON_ICONS[p.name] || 'dot', 14) + '</span>' +
                    '<span class="office-node-name">' + bdi(st.short || p.name) + '</span>' + toolState(p.name) + '</button>';
            }).join('');
            return '<section class="office-cluster' + (d.people.length > 4 ? ' is-wide' : '') + '">' +
                '<h2 class="office-cluster-title">' + icon(U.DEPT_ICONS[d.id] || 'dot', 14) + txt(d.title) +
                '<span class="office-cluster-count">' + ar(d.people.length) + '</span></h2>' +
                '<div class="office-nodes">' + nodes + '</div></section>';
        }).join('');

        return '<div class="office-screen">' +
            '<div class="office-screen-bar"><span class="office-screen-title">مكتبك</span><span class="office-screen-links">' + links + U.themeToggle() + '</span></div>' +
            '<div class="office-screen-legend">' +
            legend(D.stateLabels.working + ' ' + ar(counts.working), 'working') +
            legend(D.stateLabels.waiting + ' ' + ar(counts.waiting), 'waiting') +
            legend(D.stateLabels.ready + ' ' + ar(counts.ready), 'ready') +
            legend(D.stateLabels.stopped + ' ' + ar(counts.stopped), 'stopped') +
            '</div>' +
            '<div class="office-screen-manager"><span class="office-node-circle is-manager">' + icon('crown', 20) + '</span>' +
            '<span class="office-screen-manager-name">إنستنكت · المدير</span>' +
            '<span class="office-screen-manager-line">بياخد طلبك، بيوزّع الشغل، بيراجع، وبيسلّم.</span></div>' +
            '<div id="current-work" data-work-slot></div>' +
            '<div class="office-screen-depts">' + clusters + '</div>' +
            '<p class="office-screen-hint">دوس على أي حد تشوف شغله وآخر حاجة عملها.</p>' +
            '<div id="solo-slot"></div></div>';
    };

    V.solo = function (name, deptId) {
        var dept = D.departments.filter(function (d) { return d.id === deptId; })[0];
        if (!dept) { return ''; }
        var person = dept.people.filter(function (p) { return p.name === name; })[0];
        if (!person) { return ''; }
        var st = personStateOf(person.name);
        if (person.chip || person.card) { return toolCard(person, ''); }
        var role = person.role.indexOf(dept.title) >= 0 ? person.role : person.role;
        return '<div class="office-solo" dir="rtl">' +
            '<div class="office-solo-head"><span class="office-node-circle is-' + st.state + '">' + icon(U.PERSON_ICONS[person.name] || 'dot', 16) + '</span>' +
            '<span class="office-solo-titles"><span class="office-solo-name">' + bdi(person.name) + '</span>' +
            '<span class="office-solo-role" dir="rtl">' + txt(role) + '</span>' +
            '<span class="office-solo-dept" dir="rtl">' + txt(dept.title) + '</span></span>' +
            legend(D.stateLabels[st.state], st.state) + '</div>' +
            (person.accounts ? '<ul class="office-acc-rows">' + person.accounts.map(function (a) {
                return '<li class="office-acc-row" dir="rtl"><b>' + bdi(a.n) + '</b><span dir="rtl">' + bdi(a.state) + '</span></li>';
            }).join('') + '</ul>' : '') +
            (person.url ? '<p class="office-solo-checks"><a href="' + esc(person.url) + '" target="_blank" rel="noopener noreferrer" class="file-hover-underline">افتح الأداة</a></p>' : '') +
            (person.line ? '<p class="office-solo-line" dir="rtl">' + txt(person.line) + '</p>' : '') +
            '<p class="office-solo-last" dir="rtl"><span class="office-solo-label">آخر حاجة:</span> <span class="office-solo-value">' + bdi(st.last) + '</span></p>' +
            (person.checks ? '<p class="office-solo-checks">' + person.checks.map(bdi).join(' · ') + '</p>' : '') +
            replyPicker(person.name, dept.title) +
            '<button type="button" class="office-solo-back" data-solo-back>رجوع للمكتب</button></div>';
    };

    /* ---------- one tool / person, as its own page ---------- */
    V.detail = function (deptId, name) {
        var d = D.departments.filter(function (x) { return x.id === deptId; })[0];
        if (!d) { return null; }
        var p = d.people.filter(function (x) { return x.name === name; })[0];
        if (!p) { return null; }
        var st = personStateOf(p.name);
        if (p.chip || p.card) {
            return bar(U.DEPT_ICONS[d.id] || 'dot') +
                '<p style="margin:0 0 6px"><a href="/office/d/' + esc(d.id) + '" class="file-hover-underline">رجوع لـ' + txt(d.title) + '</a></p>' +
                toolCard(p, '/office/d/' + d.id);
        }
        var rows = '';
        function line(label, value) {
            if (!value) { return ''; }
            return '<p class="office-person-line" dir="rtl"><b>' + bdi(label) + ':</b> <span class="office-solo-value" dir="rtl">' + bdi(value) + '</span></p>';
        }
        rows += line('الدور', p.role);
        rows += line('الحالة', p.chip ? p.chip.label : D.stateLabels[st.state]);
        (p.accounts || []).forEach(function (a) { rows += line('الحساب', a.n + ' — ' + a.state); });
        rows += line('إيه اللي بيعمله', p.line);
        rows += line('الحد المجاني', p.limit);
        rows += line('آخر حاجة', st.last);
        if (p.verifiedAt) { rows += line('آخر تحقق', (U.fmtDateTime ? U.fmtDateTime(p.verifiedAt) : p.verifiedAt) + (p.evidence ? ' — ' + p.evidence : '')); }
        if (p.lastAt) { rows += line('وقتها', U.fmtDateTime ? U.fmtDateTime(p.lastAt) : p.lastAt); }
        return bar(U.DEPT_ICONS[d.id] || 'dot') +
            '<p style="margin:0 0 6px"><a href="/office/d/' + esc(d.id) + '" class="file-hover-underline">رجوع لـ' + txt(d.title) + '</a></p>' +
            '<div class="office-solo">' +
            '<div class="office-solo-head"><span class="office-node-circle is-' + st.state + '">' + icon(U.PERSON_ICONS[p.name] || 'dot', 16) + '</span>' +
            '<span class="office-solo-titles"><span class="office-solo-name">' + bdi(p.name) + '</span>' +
            '<span class="office-solo-role">' + txt(p.role) + '</span></span>' +
            (p.chip ? liveChip(p.chip.label, p.chip.tone) : legend(D.stateLabels[st.state], st.state)) + '</div>' +
            rows +
            (p.url ? '<p class="office-solo-checks"><a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer" class="office-chip is-live" style="text-decoration:none">افتح الأداة</a></p>' : '') +
            '</div>';
    };

    /* ---------- tasks: the manager, the log, what runs now, the departments ---------- */
    V.tasks = function () {
        var manager = '<div class="office-manager"><div class="office-manager-top"><p class="office-manager-name">' + icon('crown', 20) + 'إنستنكت</p>' +
            '<ul class="office-manager-steps"><li class="office-step">بياخد طلبك</li><li class="office-step">بيوزّع الشغل</li><li class="office-step">بيراجع</li><li class="office-step">بيسلّم</li></ul></div>' +
            '<p class="office-manager-line">بياخد طلبك، بيوزّع الشغل على الأقسام، بيراجع اللي طلع قبل ما ينزل، وبيسلّمك النتيجة.</p>' +
            '<p class="office-manager-note">وهو الوحيد اللي بيكلمك.</p></div>';

        var logCard = '<a href="/agreed" class="office-log-card"><span class="office-log-card-top">' +
            '<span class="office-log-card-name">' + icon('clipboard', 20) + 'سجل المتفق عليه</span>' +
            '<span class="office-log-card-meta">آخر تحديث: ' + txt(D.logUpdated) + '</span></span>' +
            '<span class="office-log-card-line">كل قاعدة وميعاد وقرار، بتاريخه ومصدره، في مكان واحد.</span>' +
            '<span class="office-log-card-open file-hover-underline">افتح السجل</span></a>';

        var tasks = '<ul class="office-tasks">' + D.tasks.map(function (t) {
            return '<li class="office-task" data-task="' + esc(t.name) + '"><div class="office-task-main"><p class="office-task-name">' + bdi(t.name) + '</p>' +
                (t.detail ? '<p class="office-task-detail">' + bdi(t.detail) + '</p>' : '') + '</div>' + liveChip(t.chip.label, t.chip.tone) + '</li>';
        }).join('') + '</ul>';

        var depts = '<div class="office-depts">' + D.departments.map(function (d) {
            var n = d.people.length;
            return '<a href="/d/' + d.id + '" class="office-dept"><span class="office-dept-top">' +
                '<span class="office-dept-name">' + icon(U.DEPT_ICONS[d.id] || 'dot', 20) + txt(d.title) + '</span>' +
                '<span class="office-dept-count">' + (n === 1 ? 'شخص واحد' : ar(n) + ' أشخاص') + '</span></span>' +
                '<span class="office-dept-line">' + txt(d.line) + '</span>' +
                '<span class="office-dept-open file-hover-underline">افتح القسم</span></a>';
        }).join('') + '</div>';

        var parked = '<p class="office-parked-intro">دي أدوات اتجرّبت واتأجلت أو اترفضت، والسبب مكتوب جنب كل واحدة.</p>' +
            '<ul class="office-parked">' + D.parked.map(function (p) {
                return '<li class="office-parked-row"><span class="office-parked-name">' + bdi(p.name) + '</span>' + chip(p.chip.label, p.chip.tone) +
                    '<span class="office-parked-why">' + txt(p.why) + '</span></li>';
            }).join('') + '</ul>';

        return bar('crown') +
            header('اللي شغّالين معاك', 'إنستنكت مدير، وتحته ' + ar(D.staffCount) + ' واحد في ' + ar(D.departments.length) + ' أقسام',
                'إنت بتطلب، وإنستنكت بيوزّع الشغل على الأقسام، ويشوفه قبل ما يوصلك. تحت المهام اللي شغالة دلوقتي، وبعدها الأقسام: دوس على أي قسم تشوف اللي فيه.') +
            '<div class="pg-figure"><figure style="margin:0"><img src="/photos/office-desk.png" alt="رسم لمكتب فيه ترابيزة وشمسية وكرسي وشوية ورق"><figcaption>رسم توضيحي للمكتب.</figcaption></figure></div>' +
            group('على القمة', 'إنستنكت، المدير', manager) +
            group('المرجع', 'كل اللي اتفقنا عليه', logCard) +
            group('دلوقتي', 'المهام اللي شغالة', tasks) +
            group('الأقسام', 'دوس على القسم تشوف اللي فيه', depts) +
            group('برّه المكتب', 'أدوات مركونة أو مرفوضة', parked) +
            closing('حالة الأدوات من تقرير ٧ ديسمبر ٢٠٢٦، واللي بيتغيّر بيتحدّث في التقرير اللي بعده. الصفحة دي بتوريك المكتب بس، مفيش حاجة بتتنفّذ منها.');
    };

    /* ---------- one department ---------- */
    V.department = function (id) {
        var d = D.departments.filter(function (x) { return x.id === id; })[0];
        if (!d) { return null; }
        var people = d.people.map(function (p) {
            var st = personStateOf(p.name);
            return '<div class="office-person" data-agent="' + esc(p.name) + '"><div class="office-person-top"><div class="office-person-head">' +
                icon(U.PERSON_ICONS[p.name] || 'dot') + '<h3 class="office-person-name"><a href="/office/d/' + esc(d.id) + '?p=' + encodeURIComponent(p.name) + '" style="text-decoration:none;color:inherit">' + bdi(p.name) + '</a></h3></div>' +
                '<span data-agent-state>' + (p.chip ? liveChip(p.chip.label, p.chip.tone) : legend(D.stateLabels[st.state], st.state)) + '</span></div>' +
                '<p class="office-person-role">' + bdi(p.role) + '</p>' +
                (p.line ? '<p class="office-person-line">' + txt(p.line) + '</p>' : '') +
                (p.accounts ? '<ul class="office-acc-rows">' + p.accounts.map(function (a) {
                    return '<li class="office-acc-row" dir="rtl"><b>' + bdi(a.n) + '</b><span dir="rtl">' + bdi(a.state) + '</span></li>';
                }).join('') + '</ul>' : '') +
                (p.url ? '<p class="office-checks"><a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer" class="office-chip is-live" style="text-decoration:none">افتح الأداة</a></p>' : '') +
                '<p class="office-person-line" style="color:var(--ds-ink-2);font-size:12px">آخر حاجة: <span data-agent-last>' + bdi(st.last) + '</span></p>' +
                (p.checks ? '<p class="office-checks">' + p.checks.map(bdi).join(' · ') + '</p>' : '') +
                replyPicker(p.name, d.title) + '</div>';
        }).join('');
        return bar(U.DEPT_ICONS[d.id] || 'dot') +
            header(d.title, d.people.length === 1 ? 'شخص واحد' : ar(d.people.length) + ' أشخاص', d.line) +
            '<div class="office-staff">' + people + '</div>' +
            closing('رجوع للمكتب فوق، وهناك كل الأقسام.');
    };

    /* ---------- the agreement log ---------- */
    V.log = function () {
        var sections = D.logSections.map(function (s) {
            var rows = s.entries.map(function (e) {
                return '<li class="office-log-row"><p class="office-log-text">' + bdi(e.text) +
                    (s.id === 'open' ? replyButton(s.title, e.text) : '') + '</p>' +
                    '<p class="office-log-meta">' + bdi(e.date) + '<span aria-hidden="true"> · </span>' + bdi(e.source) + '</p></li>';
            }).join('');
            return '<section class="office-log-section"><h2 class="office-log-title">' + icon(s.icon, 20) + txt(s.title) + '</h2>' +
                '<p class="office-log-line">' + txt(s.line) + '</p><ul class="office-log-list">' + rows + '</ul></section>';
        }).join('');
        return bar('clipboard') +
            header('سجل المتفق عليه', 'آخر تحديث: ' + D.logUpdated, D.logNote) +
            '<div class="office-log">' + sections + '</div>' +
            closing('كل سطر هنا مكتوب من ذاكرة المشروع، وجنبه تاريخه ومصدره. لو حاجة اتغيرت، السطر بيتحدّث في نفس اللينك.');
    };

    /* ---------- projects ---------- */
    V.projects = function () {
        var items = D.projects.map(function (p) {
            return '<section class="office-project"><h2 class="office-project-title">' + txt(p.title) + '</h2>' +
                '<p class="office-project-under">' + bdi(p.under) + '</p><dl class="office-project-rows">' +
                '<div class="office-project-row"><dt>آخر حاجة اتعملت</dt><dd>' + bdi(p.done) + '</dd></div>' +
                '<div class="office-project-row"><dt>مستني إيه منك</dt><dd>' + bdi(p.waiting) + replyButton(p.title, p.waiting) + '</dd></div>' +
                '<div class="office-project-row"><dt>الخطوة الجاية ومين المسؤول</dt><dd>' + bdi(p.next) + '</dd></div>' +
                '<div class="office-project-row"><dt>آخر تحديث</dt><dd>' + bdi(p.updated) + '</dd></div>' +
                '</dl></section>';
        }).join('');
        return bar('chart') +
            header('حالة المشاريع', ar(D.projects.length) + ' مشاريع · آخر تحديث: ١١ ديسمبر ٢٠٢٦', D.projectsIntro) +
            '<div class="office-projects">' + items + '</div>' +
            closing('كل سطر هنا له أصل: من ذاكرة المشروع أو من تقرير شغل حقيقي بلينك أو صورة. اللي ملقيتلهوش أصل مكتوب «مش مسجل».');
    };

    /* ---------- the site's six officers ---------- */
    V.siteTeam = function () {
        var manager = '<div class="office-manager"><div class="office-manager-top"><p class="office-manager-name">' + icon('crown', 20) + 'إنستنكت</p>' +
            '<ul class="office-manager-steps"><li class="office-step">بيوزّع الشغل</li><li class="office-step">بيراجع</li><li class="office-step">بيسلّم</li></ul></div>' +
            '<p class="office-manager-line">بيوزّع الست شغلات على الستة، وبيراجع كل حاجة قبل ما تطلع للناس.</p></div>';
        var officers = D.siteOfficers.map(function (o) {
            var state = o.ownerState === 'missing' ? legend('محتاج مسؤول', 'stopped')
                : o.chipLabel ? legend(o.chipLabel, 'stopped')
                    : legend(D.stateLabels[o.ownerState] || 'جاهز', o.ownerState);
            return '<article class="office-officer"><div class="office-officer-head"><span class="office-officer-icon">' + icon(o.icon, 18) + '</span>' +
                '<h2 class="office-officer-title">' + txt(o.title) + '</h2></div>' +
                '<p class="office-officer-job">' + bdi(o.job) + '</p>' +
                '<p class="office-officer-label">الخمس فحوص</p><ul class="office-officer-checks">' + o.checks.map(function (c) { return '<li>' + bdi(c) + '</li>'; }).join('') + '</ul>' +
                '<p class="office-officer-owner"><span class="office-officer-label">مين بيعملها دلوقتي</span>' + bdi(o.owner) + state + '</p></article>';
        }).join('');
        return bar('layout') +
            header('مسؤولو الموقع', 'ست مسؤولين + المدير', D.siteTeamIntro) +
            manager + '<div class="office-officers">' + officers + '</div>' +
            closing('ست شغلات، وكل واحدة ليها فحوص بتتعمل. اللي لسه من غير صاحب مكتوب عليه، ومش هكتب على حد إنه شغال غير لما يكون فيه شغل جاري بجد.');
    };

    window.OFFICE_VIEWS = V;
})();
