/* The twelve panel tabs, as short office routes (/office/numbers, /office/stats, ...). Every read and write goes through
 * the allow-listed Function; nothing here talks to Supabase directly. */
(function () {
    'use strict';
    var U = window.OFFICE_UI;
    var icon = U.icon, esc = U.esc, txt = U.txt, bdi = U.bdi, chip = U.chip, legend = U.legend, replyPicker = U.replyPicker;
    var ar = window.OFFICE_DATA.arabicDigits;
    var B = '/office';
    var ROUTE = { dash: 'numbers' };

    var TABS = [
        ['dash', 'لوحة الأرقام', 'chart'],
        ['problems', 'مشاكل', 'alert'],
        ['orders', 'الأوامر', 'flag'],
        ['tasks', 'المهام الدورية', 'clock'],
        ['open', 'المعلّق', 'question'],
        ['work', 'شغل المساعد', 'clipboard'],
        ['accounts', 'الحسابات', 'users'],
        ['stats', 'الإحصائيات', 'activity'],
        ['quiz', 'سؤال اليوم', 'bulb'],
        ['post', 'نشر محتوى', 'upload'],
        ['log', 'سجل المنفذ', 'book'],
        ['audit', 'فحص الموقع', 'check']
    ];

    function get(action) {
        return fetch(B + '/api/panel/' + action + '?t=' + Date.now(), { cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (j) { if (!j.ok) { throw new Error(j.error || 'read'); } return j.data; });
    }
    function post(action, body) {
        return fetch(B + '/api/panel/' + action, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body)
        }).then(function (r) { return r.json(); });
    }

    function bar(active) {
        var links = TABS.map(function (t) {
            return '<a href="' + B + '/' + (ROUTE[t[0]] || t[0]) + '" class="panel-tab' + (t[0] === active ? ' is-on' : '') + '">' + icon(t[2], 13) + esc(t[1]) + '</a>';
        }).join('');
        return '<div class="office-dept-bar"><a href="' + B + '/" class="office-back">رجوع للمكتب</a>' +
            '<span class="office-bar-end">' + U.themeToggle() + '<span class="office-icon-badge">' + icon('layout', 18) + '</span></span></div>' +
            '<nav class="panel-tabs">' + links + '</nav>';
    }

    function head(title, fact) {
        return '<header class="pg-header"><h1 class="pg-title">' + txt(title) + '</h1>' +
            (fact ? '<p class="pg-fact">' + txt(fact) + '</p>' : '') + '</header>';
    }
    function loading() { return '<p class="panel-note">بيقرا من الموقع…</p>'; }
    function failed(error) {
        return '<div class="panel-error">' + icon('alert', 15) + '<span>مقدرتش أقرا البيانات: ' + esc(String(error.message || error)) + '</span></div>';
    }
    function empty(text) { return '<p class="panel-note">' + esc(text) + '</p>'; }
    function num(value) { return value === null || value === undefined ? '-' : Number(value).toLocaleString('en-US'); }
    function dateOf(value) {
        if (!value) { return ''; }
        var d = new Date(value);
        if (isNaN(d.getTime())) { return String(value); }
        return new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', day: '2-digit', month: 'short', year: 'numeric' }).format(d);
    }
    function money0() { return ''; }

    var PLAT = { yt: 'يوتيوب', tt1: 'تيك توك قديم', tt2: 'تيك توك جديد', fb: 'فيسبوك', ig: 'إنستجرام', x: 'إكس 1', x2: 'إكس 2', th: 'ثريدز' };
    var PURL = {
        yt: 'https://www.youtube.com/channel/UCR62izgkSqFxdeSN948Io6w',
        tt1: 'https://www.tiktok.com/@fedwastafed.eg',
        tt2: 'https://www.tiktok.com/@fedwastafed_eg',
        fb: 'https://www.facebook.com/fedwastafed.eg',
        ig: 'https://www.instagram.com/fedwastafed_eg/',
        x: 'https://x.com/fedwastafed_eg',
        x2: 'https://x.com/fedwastafedeg1',
        th: 'https://www.threads.com/@fedwastafed_eg'
    };


    /* A platform row's own title wins over its key: tt1/tt2 are swapped between the link data and
     * panel_stats, so a key must never name a platform here. Links are matched on the title too. */
    var TITLE_LINK = [
        ['القديم', 'https://www.tiktok.com/@fedwastafed.eg'],
        ['الجديد', 'https://www.tiktok.com/@fedwastafed_eg'],
        ['fedwastafedeg1', 'https://x.com/fedwastafedeg1'],
        ['fedwastafed_eg', 'https://x.com/fedwastafed_eg'],
        ['يوتيوب', 'https://www.youtube.com/channel/UCR62izgkSqFxdeSN948Io6w'],
        ['فيسبوك', 'https://www.facebook.com/fedwastafed.eg'],
        ['إنستجرام', 'https://www.instagram.com/fedwastafed_eg/'],
        ['ثريدز', 'https://www.threads.com/@fedwastafed_eg']
    ];
    function rowName(row) {
        return (row && (row.title || row.name)) || PLAT[row && row.plat] || (row && row.plat) || '-';
    }
    function rowLink(row) {
        var own = row && (row.url || (row.extra && (row.extra.url || (row.extra.link || (row.extra.read && row.extra.read.url)))));
        if (own) { return own; }
        var name = String(rowName(row));
        for (var i = 0; i < TITLE_LINK.length; i += 1) {
            if (name.indexOf(TITLE_LINK[i][0]) >= 0) { return TITLE_LINK[i][1]; }
        }
        return '';
    }

    var VIEWS = {};

    VIEWS.dash = function () {
        return get('stats').then(function (rows) {
            var platforms = rows.filter(function (r) { return r.kind === 'plat'; });
            var videos = rows.filter(function (r) { return r.kind === 'video'; });
            var totalViews = 0, totalFollowers = 0;
            platforms.forEach(function (p) { totalViews += Number(p.views || 0); totalFollowers += Number(p.followers || 0); });
            var kpis = '<div class="panel-kpis">' +
                '<div class="panel-kpi"><b>' + num(totalViews) + '</b><span>مشاهدات المنصات</span></div>' +
                '<div class="panel-kpi"><b>' + num(totalFollowers) + '</b><span>إجمالي المتابعين</span></div>' +
                '<div class="panel-kpi"><b>' + ar(videos.length) + '</b><span>فيديو مقيس</span></div>' +
                '</div>';

            var cards = platforms.slice().sort(function (a, b) { return Number(b.views || 0) - Number(a.views || 0); }).map(function (p) {
                var read = p.as_of ? dateOf(p.as_of) : 'من غير قراءة';
                var stale = p.as_of ? (Date.now() - Date.parse(p.as_of)) / 3600000 > 36 : true;
                var mine = videos.filter(function (v) { return v.plat === p.plat; }).sort(function (a, b) { return Number(b.views || 0) - Number(a.views || 0); });
                var list = mine.slice(0, 8).map(function (v) {
                    return '<div class="panel-vrow"><span>' + bdi(v.title) + '</span><b>' + num(v.views) + '</b></div>';
                }).join('');
                return '<article class="panel-card">' +
                    '<div class="panel-card-top"><b>' + esc(rowName(p)) + '</b>' +
                    (stale ? legend('قراءة قديمة', 'stopped') : legend('متقراة', 'working')) + '</div>' +
                    '<div class="panel-nums">' +
                    '<span>متابعين <b>' + (p.followers_text || num(p.followers)) + '</b></span>' +
                    '<span>منشورات <b>' + num(p.items) + '</b></span>' +
                    '<span>مشاهدات <b>' + num(p.views) + '</b></span>' +
                    (p.likes !== null && p.likes !== undefined ? '<span>لايكات <b>' + num(p.likes) + '</b></span>' : '') +
                    '</div>' +
                    '<p class="panel-read">آخر قراءة: ' + esc(read) + '</p>' +
                    (list ? '<div class="panel-vlist">' + list + '</div>' : empty('مفيش أرقام لكل فيديو على المنصة دي.')) +
                    (rowLink(p) ? '<a class="office-reply panel-link" href="' + esc(rowLink(p)) + '" target="_blank" rel="noreferrer">افتح الحساب</a>' : '') +
                    replyPicker(rowName(p), 'الأرقام') +
                    '</article>';
            }).join('');

            var byVideo = {};
            videos.forEach(function (v) {
                var key = v.key || v.title;
                if (!byVideo[key]) { byVideo[key] = { title: v.title, v: {} }; }
                byVideo[key].v[v.plat] = v.views;
            });
            var table = Object.keys(byVideo).map(function (k) {
                var row = byVideo[k];
                var cells = ['yt', 'tt1', 'tt2', 'fb', 'ig', 'x', 'x2', 'th'].map(function (p) {
                    var value = row.v[p];
                    return '<span class="panel-cell' + (value === undefined ? ' is-na' : '') + '">' + (value === undefined ? '-' : num(value)) + '</span>';
                }).join('');
                return '<div class="panel-row"><span class="panel-row-title">' + bdi(row.title) + '</span>' + cells + '</div>';
            }).join('');

            return head('لوحة الأرقام', 'أرقام المنصات من الموقع، كل رقم بتاريخ قراءته') + kpis +
                '<section class="pg-group"><p class="pg-label">المنصات</p><h2 class="pg-heading">كل منصة وقراءتها</h2><div class="panel-cards">' + cards + '</div></section>' +
                '<section class="pg-group"><p class="pg-label">المقارنة</p><h2 class="pg-heading">نفس الفيديو على كل منصة</h2><div class="panel-table">' +
                '<div class="panel-row is-head"><span class="panel-row-title">الفيديو</span>' + ['YT', 'TT', 'TT2', 'FB', 'IG', 'X', 'X2', 'TH'].map(function (l) { return '<span class="panel-cell">' + l + '</span>'; }).join('') + '</div>' +
                table + '</div></section>';
        });
    };
    VIEWS.problems = function () {
        var FILTERS = [['all', 'الكل'], ['open', 'مفتوحة'], ['appealed', 'استئناف'], ['resolved', 'اتحلت']];
        return get('problems').then(function (rows) {
            var current = window.PANEL_FILTER || 'all';
            var counts = { all: rows.length, open: 0, appealed: 0, resolved: 0 };
            rows.forEach(function (r) { if (counts[r.status] !== undefined) { counts[r.status] += 1; } });
            var filters = '<div class="panel-segs">' + FILTERS.map(function (f) {
                return '<button type="button" class="panel-seg' + (current === f[0] ? ' is-on' : '') + '" data-filter="' + f[0] + '">' + f[1] + ' ' + ar(counts[f[0]]) + '</button>';
            }).join('') + '</div>';
            var shown = rows.filter(function (r) { return current === 'all' || r.status === current; });
            var list = shown.map(function (r) {
                var next = r.status === 'open' ? 'appealed' : r.status === 'appealed' ? 'resolved' : 'open';
                var label = next === 'appealed' ? 'استئناف' : next === 'resolved' ? 'اتحلت' : 'إرجاع لمفتوحة';
                return '<article class="panel-card"><div class="panel-card-top"><b>' + bdi(r.title) + '</b>' +
                    legend(r.status === 'resolved' ? 'اتحلت' : r.status === 'appealed' ? 'استئناف' : 'مفتوحة', r.status === 'resolved' ? 'working' : r.status === 'appealed' ? 'waiting' : 'stopped') + '</div>' +
                    '<p class="panel-read">' + bdi(r.account || '') + ' · ' + esc(r.kind || '') + '</p>' +
                    '<p class="panel-line">' + bdi(r.reason || '') + '</p>' +
                    '<p class="panel-read">اتكشفت: ' + esc(dateOf(r.detected_at)) + '</p>' +
                    '<button type="button" class="office-reply panel-write" data-problem="' + esc(r.id) + '" data-status="' + esc(next) + '">' + esc(label) + '</button>' +
                    replyPicker(r.title, 'المشاكل') +
                    '</article>';
            }).join('');
            return head('مشاكل', 'كل مشكلة وحالتها، والحالة بتتغير من هنا') + filters +
                '<section class="pg-group"><p class="pg-label">القايمة</p><h2 class="pg-heading">' + ar(shown.length) + ' مشكلة</h2>' +
                (list || empty('مفيش مشاكل في الفلتر ده.')) + '</section>';
        });
    };

    VIEWS.orders = function () {
        return get('orders').then(function (rows) {
            var SEC = { pause: 'إيقاف', do: 'أوامر شغالة', never: 'ممنوع', prefer: 'تفضيلات', note: 'ملاحظات' };
            var groups = {};
            rows.forEach(function (r) { (groups[r.sec] = groups[r.sec] || []).push(r); });
            var html = Object.keys(groups).map(function (sec) {
                return '<section class="pg-group"><p class="pg-label">' + esc(SEC[sec] || sec) + '</p><h2 class="pg-heading">' + ar(groups[sec].length) + ' أمر</h2>' +
                    groups[sec].map(function (r) {
                        return '<article class="panel-card"><p class="panel-line">' + bdi(r.txt) + '</p>' +
                            (r.said_at ? '<p class="panel-read">' + bdi(r.said_at) + '</p>' : '') +
                            (r.note ? '<p class="panel-read">' + bdi(r.note) + '</p>' : '') + '</article>';
                    }).join('') + '</section>';
            }).join('');
            return head('الأوامر', 'كل أمر قاله، مقسّم على أقسامه') + html;
        });
    };

    VIEWS.tasks = function () {
        return get('tasks').then(function (rows) {
            var list = rows.map(function (r) {
                return '<article class="panel-card"><div class="panel-card-top"><b>' + bdi(r.name) + '</b>' +
                    (r.times ? legend(r.times, 'waiting') : '') + '</div>' +
                    (r.detail ? '<p class="panel-line">' + bdi(r.detail) + '</p>' : '') +
                    '<p class="panel-read">' + bdi(r.schedule || '') + '</p>' + replyPicker(r.name, 'المهام الدورية') + '</article>';
            }).join('');
            return head('المهام الدورية', ar(rows.length) + ' مهمة ومواعيدها') +
                '<section class="pg-group"><p class="pg-label">المهام</p><h2 class="pg-heading">اللي بتتكرر</h2>' + list + '</section>';
        });
    };

    VIEWS.open = function () {
        return get('open').then(function (rows) {
            var list = rows.map(function (r) {
                return '<article class="panel-card"><b>' + bdi(r.name) + '</b>' +
                    (r.detail ? '<p class="panel-line">' + bdi(r.detail) + '</p>' : '') + replyPicker(r.name, 'المعلّق') + '</article>';
            }).join('');
            return head('المعلّق', ar(rows.length) + ' حاجة مستنية') +
                '<section class="pg-group"><p class="pg-label">مستني</p><h2 class="pg-heading">اللي واقف على حاجة</h2>' + (list || empty('مفيش حاجة معلقة.')) + '</section>';
        });
    };

    VIEWS.work = function () {
        return get('work').then(function (rows) {
            var counts = {};
            rows.forEach(function (r) { counts[r.status] = (counts[r.status] || 0) + 1; });
            var summary = '<div class="panel-kpis">' + Object.keys(counts).map(function (k) {
                return '<div class="panel-kpi"><b>' + ar(counts[k]) + '</b><span>' + esc(k) + '</span></div>';
            }).join('') + '</div>';
            var list = rows.map(function (r) {
                return '<article class="panel-card"><div class="panel-card-top"><b>' + bdi(r.title) + '</b>' +
                    legend(r.status || '-', r.status === 'خلص' ? 'working' : 'waiting') + '</div>' +
                    (r.done ? '<p class="panel-line">اتعمل: ' + bdi(r.done) + '</p>' : '') +
                    (r.latest ? '<p class="panel-read">' + bdi(r.latest) + '</p>' : '') +
                    '<p class="panel-read">' + esc(dateOf(r.updated)) + (r.next_label ? ' · ' + bdi(r.next_label) : '') + '</p>' + replyPicker(r.title, 'شغل المساعد') + '</article>';
            }).join('');
            return head('شغل المساعد', ar(rows.length) + ' بند شغل') + summary +
                '<section class="pg-group"><p class="pg-label">التفاصيل</p><h2 class="pg-heading">كل بند وآخر حاجة فيه</h2>' + list + '</section>';
        });
    };

    VIEWS.videos = function () {
        return get('videos').then(function (rows) {
            var ORDER = ['جاهز — مستني موافقته', 'مستني قرارك', 'شغال عليه', 'مركون', 'محتاج تأكيد', 'مخطط', 'منشور'];
            var TONE = {
                'جاهز — مستني موافقته': 'waiting',
                'مستني قرارك': 'waiting',
                'شغال عليه': 'working',
                'مركون': 'stopped',
                'محتاج تأكيد': 'stopped',
                'مخطط': 'stopped',
                'منشور': 'working'
            };
            var counts = {};
            rows.forEach(function (r) { counts[r.state] = (counts[r.state] || 0) + 1; });
            var kpis = '<div class="panel-kpis">' + ORDER.filter(function (k) { return counts[k]; }).map(function (k) {
                return '<div class="panel-kpi"><b>' + ar(counts[k]) + '</b><span>' + esc(k) + '</span></div>';
            }).join('') + '</div>';

            function card(r) {
                var bits = [];
                if (r.kind) { bits.push(chip(r.kind, 'ready')); }
                if (r.seconds) { bits.push('<span class="panel-read">' + esc(String(Number(r.seconds).toFixed(1))) + ' ثانية</span>'); }
                if (r.size) { bits.push('<span class="panel-read">' + bdi(r.size) + '</span>'); }
                var plats = (r.platforms || []).map(function (x) { return chip(x, 'ready'); }).join('');
                return '<article class="panel-card"><div class="panel-card-top"><b>' + bdi(r.title) + '</b>' +
                    legend(r.state, TONE[r.state] || 'waiting') + '</div>' +
                    (r.note ? '<p class="panel-line">' + bdi(r.note) + '</p>' : '') +
                    ((bits.length || plats) ? '<p class="panel-read">' + bits.join(' · ') + (plats ? ' · ' + plats : '') + '</p>' : '') +
                    (r.url ? '<a class="office-reply panel-link" href="' + esc(r.url) + '" target="_blank" rel="noreferrer">افتح الفيديو</a>' : '') +
                    (r.source ? '<p class="panel-read">المصدر: ' + bdi(r.source) + '</p>' : '') +
                    replyPicker(r.title, 'الفيديوهات') +
                    '</article>';
            }

            var sections = ORDER.filter(function (k) { return counts[k]; }).map(function (k) {
                var list = rows.filter(function (r) { return r.state === k; }).map(card).join('');
                return '<section class="pg-group"><p class="pg-label">' + esc(k) + '</p>' +
                    '<h2 class="pg-heading">' + ar(counts[k]) + ' فيديو</h2>' + list + '</section>';
            }).join('');

            return head('الفيديوهات', ar(rows.length) + ' فيديو مسجل، وكل واحد بحالته') + kpis + sections;
        });
    };

    VIEWS.accounts = function () {
        return get('accounts').then(function (rows) {
            var groups = {}, order = [];
            rows.forEach(function (r) { if (!groups[r.grp]) { groups[r.grp] = []; order.push(r.grp); } groups[r.grp].push(r); });
            var html = order.map(function (g) {
                return '<section class="pg-group"><p class="pg-label">' + esc(g) + '</p><h2 class="pg-heading">' + ar(groups[g].length) + ' حساب</h2>' +
                    groups[g].map(function (r) {
                        return '<div class="panel-row is-plain"><span class="panel-row-title">' + bdi(r.name) + '</span>' +
                            '<span class="panel-cell">' + bdi(r.handle || '') + '</span></div>';
                    }).join('') + '</section>';
            }).join('');
            return head('الحسابات', ar(rows.length) + ' حساب بأسمائه بس') + html;
        });
    };

    VIEWS.stats = function () {
        return get('siteStats').then(function (data) {
            var s = data || {};
            var v = s.visitors || {}, w = s.views || {};
            var kpis = '<div class="panel-kpis">' +
                '<div class="panel-kpi"><b>' + num(v.today) + '</b><span>زوار النهاردة</span></div>' +
                '<div class="panel-kpi"><b>' + num(w.today) + '</b><span>مشاهدات النهاردة</span></div>' +
                '<div class="panel-kpi"><b>' + num(v.d7) + '</b><span>زوار ٧ أيام</span></div>' +
                '<div class="panel-kpi"><b>' + num(w.d30) + '</b><span>مشاهدات ٣٠ يوم</span></div>' +
                '</div>';
            function rows(list, label, key) {
                if (!Array.isArray(list) || !list.length) { return empty('مفيش بيانات لسه.'); }
                return '<div class="panel-vlist">' + list.slice(0, 10).map(function (x) {
                    return '<div class="panel-vrow"><span>' + bdi(String(x[key] || x.p || x.title || '-')) + '</span><b>' + num(x.n || x.clicks || x.views) + '</b></div>';
                }).join('') + '</div>';
            }
            var days = Array.isArray(s.days) ? s.days : [];
            var peak = days.reduce(function (m, d) { return Math.max(m, Number(d.v || 0)); }, 0) || 1;
            var chart = days.length ? '<div class="panel-chart">' + days.slice(-14).map(function (d) {
                var h = Math.max(3, Math.round(Number(d.v || 0) / peak * 100));
                return '<span class="panel-bar" style="height:' + h + '%" title="' + esc(String(d.d || '') + ' · ' + Number(d.v || 0)) + '"></span>';
            }).join('') + '</div>' +
                '<p class="panel-read">' + ar(days.length) + ' يوم · أعلى يوم ' + num(peak) + ' مشاهدة</p>' : '';
            return head('الإحصائيات', 'زوار ومشاهدات الموقع من إحصائيات الموقع') + kpis +
                '<section class="pg-group"><p class="pg-label">الصفحات</p><h2 class="pg-heading">أكتر صفحات بتتفتح</h2>' + rows(s.pages, 'pages', 'p') + '</section>' +
                '<section class="pg-group"><p class="pg-label">الفيديوهات</p><h2 class="pg-heading">أكتر فيديوهات بتتدوس</h2>' + rows(s.videos || s.clicks, 'videos', 't') + '</section>' +
                (chart ? '<section class="pg-group"><p class="pg-label">آخر ١٤ يوم</p><h2 class="pg-heading">الحركة اليومية</h2>' + chart + '</section>' : '');
        });
    };

    function form(fields, submitLabel, onSubmit) {
        var html = fields.map(function (f) {
            var tag = f.type === 'textarea' ? 'textarea' : 'input';
            var attrs = 'name="' + f.name + '" placeholder="' + esc(f.label) + '"' +
                (f.type === 'textarea' ? ' rows="2"' : ' type="' + (f.type || 'text') + '"') +
                (f.required ? ' required' : '');
            return '<label class="panel-field"><span>' + esc(f.label) + '</span><' + tag + ' ' + attrs + '></' + tag + '></label>';
        }).join('');
        return '<form class="panel-form" data-form="1">' + html + '<button type="submit" class="panel-submit">' + esc(submitLabel) + '</button></form>';
    }

    VIEWS.quiz = function () {
        return get('quiz').then(function (rows) {
            var list = rows.map(function (r) {
                var options = [];
                try { options = typeof r.options === 'string' ? JSON.parse(r.options) : (r.options || []); } catch (e) { options = []; }
                return '<article class="panel-card"><div class="panel-card-top"><b>' + bdi(r.q) + '</b>' +
                    '<button type="button" class="panel-x" data-quiz-delete="' + esc(r.id) + '" aria-label="امسح السؤال">×</button></div>' +
                    '<p class="panel-line">' + options.map(function (o, i) { return (i === Number(r.answer) ? '✔ ' : '· ') + esc(o); }).join('  ') + '</p>' +
                    '<p class="panel-read">' + bdi(r.source_name || '') + (r.day ? ' · ' + bdi(r.day) : '') + '</p></article>';
            }).join('');
            var add = form([
                { name: 'q', label: 'السؤال', required: true },
                { name: 'o0', label: 'اختيار ١', required: true },
                { name: 'o1', label: 'اختيار ٢', required: true },
                { name: 'o2', label: 'اختيار ٣', required: true },
                { name: 'answer', label: 'رقم الإجابة (0 أو 1 أو 2)', required: true },
                { name: 'source_name', label: 'اسم المصدر', required: true },
                { name: 'source_url', label: 'لينك المصدر', required: true }
            ], 'ضيف السؤال', 'quiz-add');
            return head('سؤال اليوم', ar(rows.length) + ' سؤال') +
                '<section class="pg-group"><p class="pg-label">الأسئلة</p><h2 class="pg-heading">اللي على الموقع</h2>' + (list || empty('مفيش أسئلة.')) + '</section>' +
                '<section class="pg-group"><p class="pg-label">إضافة</p><h2 class="pg-heading">سؤال جديد</h2>' + add + '</section>';
        });
    };

    VIEWS.post = function () {
        var add = form([
            { name: 'kind', label: 'النوع (video أو news أو note)', required: true },
            { name: 'title', label: 'العنوان', required: true },
            { name: 'body', label: 'النص (اختياري)', type: 'textarea' },
            { name: 'url', label: 'اللينك (اختياري)' }
        ], 'انشر البوست', 'post-add');
        return get('stats').catch(function () { return []; }).then(function () {
            return head('نشر محتوى', 'بوست جديد على الصفحة العامة') +
                '<section class="pg-group"><p class="pg-label">نشر</p><h2 class="pg-heading">بوست جديد</h2>' + add + '</section>';
        });
    };

    VIEWS.log = function () {
        return get('log').then(function (rows) {
            var list = rows.map(function (r) {
                return '<article class="panel-card"><b>' + bdi(r.title) + '</b>' +
                    (r.detail ? '<p class="panel-line">' + bdi(r.detail) + '</p>' : '') +
                    '<p class="panel-read">' + esc(dateOf(r.created_at)) + '</p></article>';
            }).join('');
            var add = form([
                { name: 'title', label: 'عنوان السطر', required: true },
                { name: 'detail', label: 'التفاصيل', type: 'textarea' }
            ], 'ضيف سطر', 'log-add');
            return head('سجل المنفذ', ar(rows.length) + ' سطر') +
                '<section class="pg-group"><p class="pg-label">إضافة</p><h2 class="pg-heading">سطر جديد</h2>' + add + '</section>' +
                '<section class="pg-group"><p class="pg-label">السجل</p><h2 class="pg-heading">الأحدث فوق</h2>' + (list || empty('السجل فاضي.')) + '</section>';
        });
    };

    VIEWS.audit = function () {
        return get('meta').then(function (rows) {
            var run = rows.filter(function (r) { return r.key === 'audit_run'; })[0];
            var fixes = rows.filter(function (r) { return String(r.key).indexOf('audit_fix') === 0; });
            var detail = {};
            if (run && run.note) { try { detail = JSON.parse(run.note); } catch (e) { detail = {}; } }
            var counters = Object.keys(detail).map(function (k) {
                return '<div class="panel-kpi"><b>' + num(detail[k]) + '</b><span>' + esc(k) + '</span></div>';
            }).join('');
            var fixList = fixes.map(function (f) {
                var note = f.note;
                try { note = JSON.stringify(JSON.parse(f.note)); } catch (e) { note = String(f.note || ''); }
                return '<article class="panel-card"><b>' + bdi(f.key) + '</b><p class="panel-line">' + bdi(note.slice(0, 240)) + '</p>' +
                    '<p class="panel-read">' + esc(dateOf(f.at)) + '</p></article>';
            }).join('');
            return head('فحص الموقع', run ? 'آخر فحص: ' + dateOf(run.at) : 'مفيش فحص مسجل') +
                (counters ? '<div class="panel-kpis">' + counters + '</div>' : '') +
                '<section class="pg-group"><p class="pg-label">آخر إصلاحات</p><h2 class="pg-heading">' + ar(fixes.length) + ' إصلاح</h2>' + (fixList || empty('مفيش إصلاحات مسجلة.')) + '</section>';
        });
    };

    window.OFFICE_PANEL = {
        tabs: TABS,
        bar: bar,
        render: function (tab) {
            var view = VIEWS[tab];
            if (!view) { return Promise.resolve(bar(tab) + head('الصفحة مش موجودة', 'التاب ده مش في اللوحة')); }
            return Promise.resolve(view()).then(function (html) { return bar(tab) + html; })
                .catch(function (error) { return bar(tab) + head(tab, '') + failed(error); });
        },
        get: get,
        post: post,
        refresh: null
    };
})();
