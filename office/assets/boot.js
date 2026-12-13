/* Router, theme toggle, the numbers page, and the small bits of behaviour. */
(function () {
    'use strict';
    var D = window.OFFICE_DATA;
    var U = window.OFFICE_UI;
    var V = window.OFFICE_VIEWS;
    var icon = U.icon, esc = U.esc, txt = U.txt, bdi = U.bdi, fmtDateTime = U.fmtDateTime, bar = U.bar, header = U.header, group = U.group, closing = U.closing, replyButton = U.replyButton;
    var ar = D.arabicDigits;
    var app = document.getElementById('app');

    /* ---------- theme ---------- */
    function applyTheme(mode) {
        document.documentElement.setAttribute('data-theme', mode);
        document.documentElement.style.colorScheme = mode;
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) { meta.setAttribute('content', mode === 'dark' ? '#1a1514' : '#f4efec'); }
    }
    function toggleTheme() {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem('office-theme', next); } catch (e) {}
        document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
            var label = next === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي';
            button.setAttribute('aria-label', label);
            button.setAttribute('title', label);
            button.innerHTML = icon(next === 'dark' ? 'sun' : 'moon', 16);
        });
    }

    /* ---------- numbers, read from the stats file ---------- */
    var STATS_SOURCES = ['/data/stats.json', 'https://fedwastafed-site.pages.dev/data/stats.json'];

    function pick(source, keys) {
        for (var i = 0; i < keys.length; i += 1) {
            if (source[keys[i]] !== undefined && source[keys[i]] !== null) { return source[keys[i]]; }
        }
        return undefined;
    }
    function asText(value) {
        if (value === undefined || value === null) { return ''; }
        if (typeof value === 'number') { return value.toLocaleString('ar-EG'); }
        return String(value);
    }
    function isStale(readAt) {
        var time = Date.parse(readAt);
        if (isNaN(time)) { return false; }
        return Date.now() - time > 36 * 60 * 60 * 1000;
    }
    function normalizeAccount(raw, platform) {
        var readAt = asText(pick(raw, ['readAt', 'read_at', 'readingAt', 'reading_at', 'updatedAt', 'updated_at']));
        var followersText = asText(pick(raw, ['followers_text', 'followersText']));
        var followers = asText(pick(raw, ['followers', 'followersCount', 'followers_count', 'subscribers']));
        return {
            platform: platform,
            handle: asText(pick(raw, ['handle', 'account', 'name', 'username'])),
            views: asText(pick(raw, ['views', 'viewCount', 'view_count'])),
            followers: followersText || followers,
            posts: asText(pick(raw, ['posts', 'postsCount', 'posts_count', 'videos'])),
            likes: asText(pick(raw, ['likes', 'likesCount', 'likes_count'])),
            readAt: readAt,
            viewsReadAt: asText(pick(raw, ['views_read_at', 'viewsReadAt'])),
            postsReadAt: asText(pick(raw, ['posts_read_at', 'postsReadAt'])),
            stale: isStale(readAt)
        };
    }
    function normalizeStats(payload) {
        if (!payload || typeof payload !== 'object') { return { state: 'missing' }; }
        var updatedAt = asText(pick(payload, ['updatedAt', 'updated_at', 'readAt', 'generatedAt']));
        var rows = [];
        var platforms = pick(payload, ['platforms', 'platform']);
        if (Array.isArray(platforms)) {
            platforms.forEach(function (group) {
                if (!group || typeof group !== 'object') { return; }
                var name = asText(pick(group, ['name', 'platform', 'id']));
                var accounts = pick(group, ['accounts', 'handles']);
                if (Array.isArray(accounts)) {
                    accounts.forEach(function (account) { if (account && typeof account === 'object') { rows.push(normalizeAccount(account, name)); } });
                } else if (name) {
                    rows.push(normalizeAccount(group, name));
                }
            });
        }
        if (!rows.length) {
            var accounts = pick(payload, ['accounts', 'stats', 'items', 'data']);
            if (Array.isArray(accounts)) {
                accounts.forEach(function (item) {
                    if (item && typeof item === 'object') { rows.push(normalizeAccount(item, asText(pick(item, ['platform', 'service', 'network'])))); }
                });
            }
        }
        if (!rows.length) { return { state: 'missing' }; }
        return { state: 'ready', rows: rows, updatedAt: updatedAt };
    }
    function loadStats() {
        var index = 0;
        function attempt() {
            if (index >= STATS_SOURCES.length) { return Promise.resolve({ state: 'missing' }); }
            var url = STATS_SOURCES[index];
            index += 1;
            return fetch(url + (url.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' })
                .then(function (response) {
                    if (!response.ok) { throw new Error('status ' + response.status); }
                    return response.json();
                })
                .then(normalizeStats)
                .catch(attempt);
        }
        return attempt();
    }

    function numbersHtml() {
        var owner = D.personState['صاحب الأرقام'] || { state: 'ready', last: 'مفيش سجل في الذاكرة.' };
        var watcher = D.personState['مراقب الأخبار'] || { state: 'ready', last: 'مفيش سجل في الذاكرة.' };
        function person(iconName, name, role, record) {
            return '<article class="office-person"><div class="office-person-top"><div class="office-person-head">' + icon(iconName) +
                '<h3 class="office-person-name">' + txt(name) + '</h3></div>' + U.legend(D.stateLabels[record.state], record.state) + '</div>' +
                '<p class="office-person-role">' + txt(role) + '</p><p class="office-person-line">' + txt(record.last) + '</p></article>';
        }
        return '<div id="numbers-owner">' + group('مين مسؤول', 'القسم وأفراده',
            person('activity', 'صاحب الأرقام', 'الأرقام والحسابات', owner) + person('newspaper', 'مراقب الأخبار', 'المتابعة', watcher)) + '</div>' +
            '<div id="numbers-data"></div>' +
            closing('كل رقم مقروء من الموقع في وقته، واللي قديم بيبان عليه إنه قديم. لو رقم غلط، قولي وأنا أراجع مصدره.');
    }

    function paintStats(result) {
        var host = document.getElementById('numbers-data');
        if (!host) { return; }
        var fact = document.querySelector('.pg-fact');
        if (result.state === 'ready' && fact) {
            var newest = result.updatedAt;
            if (!newest) {
                result.rows.forEach(function (row) { if (row.readAt && (!newest || Date.parse(row.readAt) > Date.parse(newest))) { newest = row.readAt; } });
            }
            if (newest) { fact.innerHTML = 'آخر قراءة: ' + fmtDateTime(newest); }
        }
        if (result.state === 'ready') {
            host.innerHTML = group('الأرقام', 'أرقام المنصات', '<div class="office-stats">' + result.rows.map(function (row) {
                var numbers = '';
                if (row.followers) { numbers += '<span>متابعين: ' + bdi(row.followers) + '</span>'; }
                if (row.posts) { numbers += '<span>بوستات: ' + bdi(row.posts) + '</span>'; }
                if (row.views) { numbers += '<span>مشاهدات: ' + bdi(row.views) + '</span>'; }
                if (row.likes) { numbers += '<span>لايكات: ' + bdi(row.likes) + '</span>'; }
                if (!numbers) { numbers = '<span>مفيش أرقام مسجلة</span>'; }
                var reads = '';
                if (row.readAt) { reads += '<span>الحساب: ' + fmtDateTime(row.readAt) + '</span>'; }
                if (row.viewsReadAt) { reads += '<span>المشاهدات: ' + fmtDateTime(row.viewsReadAt) + '</span>'; }
                if (row.postsReadAt) { reads += '<span>البوستات: ' + fmtDateTime(row.postsReadAt) + '</span>'; }
                if (!reads) { reads = '<span>وقت القراءة مش مسجل</span>'; }
                return '<div class="office-stat"><div class="office-stat-top">' +
                    '<span class="office-stat-platform">' + bdi(row.platform) + '</span>' +
                    (row.handle ? '<span class="office-stat-handle">' + bdi(row.handle) + '</span>' : '') + '</div>' +
                    '<p class="office-stat-numbers">' + numbers + '</p>' +
                    '<p class="office-stat-read">' + reads + (row.stale ? U.legend('قديم', 'stopped') : '') + '</p></div>';
            }).join('') + '</div>');
            return;
        }
        host.innerHTML = group('الأرقام', 'أرقام المنصات',
            '<article class="office-stat office-stat-empty"><p class="office-stat-platform">' +
            (result.state === 'loading' ? 'بيقرا الأرقام…' : 'البيانات لسه بتتنقل') + '</p>' +
            '<p class="office-stat-read">الأرقام بتتقرا من ملف الموقع، ولحد ما الملف يبقى جاهز مش هعرض أرقام من دماغي.</p>' +
            replyButton('الأرقام والحسابات', 'ملف الأرقام على الموقع لسه مش جاهز — تحب أعرض الأرقام من لوحة الموقع نفسها بدل الملف؟') +
            '</article>');
    }

    V.numbers = function () {
        return bar('chart') +
            header('الأرقام والحسابات', 'الأرقام بتتقرا من ملف الموقع',
                'كل رقم هنا مقروء من ملف الأرقام بتاع الموقع، وجنبه وقت قراءته. اللي مش موجود مكتوب إنه لسه بيتنقل، مش متخمّن.') +
            numbersHtml();
    };
    V.afterNumbers = function () {
        loadStats().then(paintStats);
    };

    /* ---------- reply on any item ---------- */
    document.addEventListener('click', function (event) {
        var close = event.target.closest('[data-reply-close]');
        if (close) { var open = document.querySelector('.office-reply-sheet'); if (open) { open.parentNode.removeChild(open); } var mask = document.querySelector('.office-sheet-mask'); if (mask) { mask.parentNode.removeChild(mask); } return; }
        var copy = event.target.closest('[data-reply-copy]');
        if (copy) {
            var text = copy.getAttribute('data-reply-copy') || '';
            if (navigator.clipboard) { navigator.clipboard.writeText(text).catch(function () {}); }
            copy.textContent = 'اتنسخ — افتح التطبيق والصقه';
            return;
        }
        var button = event.target.closest('[data-reply]');
        if (!button) { return; }
        event.preventDefault();
        var old = document.querySelector('.office-reply-sheet'); if (old) { old.parentNode.removeChild(old); }
        var oldMask = document.querySelector('.office-sheet-mask'); if (oldMask) { oldMask.parentNode.removeChild(oldMask); }
        document.body.insertAdjacentHTML('beforeend', U.replySheet(button.getAttribute('data-reply'), button.getAttribute('data-page')));
    }, true);

    /* ---------- routing ---------- */
    var TAB_ROUTES = {
        numbers: 'dash', problems: 'problems', orders: 'orders', tasks: 'tasks', open: 'open',
        work: 'work', accounts: 'accounts', stats: 'stats', quiz: 'quiz', post: 'post',
        log: 'log', audit: 'audit'
    };
    var SHORT_OF = { dash: 'numbers' };
    function pathOf() {
        var path = location.pathname.replace(/\/+$/, '');
        if (path === '/office') { return '/'; }
        if (path.indexOf('/office/') === 0) { path = path.slice('/office'.length); }
        return path === '' ? '/' : path;
    }

    function render() {
        var path = pathOf();
        var html = null;
        if (window.OFFICE_LIVE) { window.OFFICE_LIVE.stop(); }
        if (path === '/') { html = V.screen(); }
        else if (path === '/videos' && window.OFFICE_PANEL) {
            app.innerHTML = '';
            window.OFFICE_PANEL.render('videos').then(function (markup) { app.innerHTML = markup; });
            return;
        }
        else if (path === '/projects') { html = V.projects(); }
        else if (path === '/site-team') { html = V.siteTeam(); }
        else if (path === '/live') { html = window.OFFICE_LIVE ? window.OFFICE_LIVE.render() : V.tasks(); }
        else if (path.indexOf('/d/') === 0) {
            var deptId = path.slice(3);
            var person = new URLSearchParams(location.search).get('p');
            /* أدوات التوليد مالهاش صفحة تفاصيل: أي لينك قديم ليها بيفتح موقعها الرسمي. */
            var tool = person ? (D.genTools || []).filter(function (t) { return t.name === person && t.url; })[0] : null;
            if (tool) { location.replace(tool.url); return; }
            html = person ? V.detail(deptId, person) : V.department(deptId);
        }
        else if (TAB_ROUTES[path.slice(1)] && window.OFFICE_PANEL) {
            app.innerHTML = '';
            window.OFFICE_PANEL.render(TAB_ROUTES[path.slice(1)]).then(function (markup) { app.innerHTML = markup; });
            return;
        }
        else if (path === '/panel' || path.indexOf('/panel/') === 0) {
            var legacy = path.replace(/^\/panel\/?/, '') || 'dash';
            location.replace('/office/' + (SHORT_OF[legacy] || legacy) + location.search + location.hash);
            return;
        }
        if (!html) {
            html = bar('question') + header('الصفحة مش موجودة', 'اللينك ده مش في المكتب', 'ارجع للمكتب من فوق واختار اللي إنت عايزه.');
            app.innerHTML = html;
            return;
        }
        app.innerHTML = html;
        if (path === '/live' && window.OFFICE_LIVE) { window.OFFICE_LIVE.start(); }
        if (path === '/' && window.OFFICE_WORK) { window.OFFICE_WORK.start(); }
    }

    function navigate(url) {
        var target = (url.indexOf('/office') === 0 ? url : '/office' + url);
        if (target === location.pathname) { return; }
        history.pushState({}, '', target);
        render();
        window.scrollTo(0, 0);
    }

    document.addEventListener('click', function (event) {
        var target = event.target;
        if (!(target instanceof Element)) { return; }
        var toggle = target.closest('[data-theme-toggle]');
        if (toggle) { event.preventDefault(); toggleTheme(); return; }
        var node = target.closest('[data-person]');
        if (node) {
            var slot = document.getElementById('solo-slot');
            if (slot) {
                slot.innerHTML = V.solo(node.getAttribute('data-person'), node.getAttribute('data-dept'));
                slot.scrollIntoView({ block: 'nearest' });
            }
            return;
        }
        if (target.closest('[data-solo-back]')) {
            var box = document.getElementById('solo-slot');
            if (box) { box.innerHTML = ''; }
            return;
        }
        var filter = target.closest('[data-filter]');
        if (filter) {
            window.PANEL_FILTER = filter.getAttribute('data-filter');
            render();
            return;
        }
        var problem = target.closest('[data-problem]');
        if (problem) {
            var id = problem.getAttribute('data-problem');
            var status = problem.getAttribute('data-status');
            problem.disabled = true;
            problem.textContent = 'بيغيّر…';
            window.OFFICE_PANEL.post('problem-status', { id: Number(id), status: status }).then(function (r) {
                if (!r.ok) { throw new Error(r.error || 'write'); }
                render();
            }).catch(function () { problem.disabled = false; problem.textContent = 'مقدرتش أغيّر — جرب تاني'; });
            return;
        }
        var del = target.closest('[data-quiz-delete]');
        if (del) {
            if (!window.confirm('تمسح السؤال ده؟')) { return; }
            window.OFFICE_PANEL.post('quiz-delete', { id: Number(del.getAttribute('data-quiz-delete')) })
                .then(function (r) { if (!r.ok) { throw new Error(r.error || 'write'); } render(); })
                .catch(function () { window.alert('مقدرتش أمسح السؤال.'); });
            return;
        }
        var link = target.closest('a');
        if (link && link.origin === location.origin && link.target !== '_blank' && !link.hasAttribute('download')) {
            var url = link.pathname.replace(/^\/office/, '') || '/';
            if (url && url !== location.pathname) {
                event.preventDefault();
                navigate(url);
            }
        }
    });

    document.addEventListener('submit', function (event) {
        var form = event.target;
        if (!(form instanceof HTMLFormElement) || !form.hasAttribute('data-form')) { return; }
        event.preventDefault();
        var data = {};
        new FormData(form).forEach(function (value, key) { data[key] = String(value); });
        var action = form.querySelector('.panel-submit');
        var label = action ? action.textContent : '';
        if (action) { action.disabled = true; action.textContent = 'بيبعت…'; }
        function fail(message) {
            if (action) { action.disabled = false; action.textContent = label; }
            window.alert(message || 'مقدرش يبعت.');
        }
        var body = null;
        if (data.o0 !== undefined) {
            body = {
                q: data.q, options: [data.o0, data.o1, data.o2], answer: Number(data.answer),
                source_name: data.source_name, source_url: data.source_url
            };
            window.OFFICE_PANEL.post('quiz-add', body)
                .then(function (r) { if (!r.ok) { throw new Error(r.field || r.error); } render(); })
                .catch(function (e) { fail('راجع البيانات: ' + (e.message || '')); });
            return;
        }
        if (data.kind !== undefined) {
            window.OFFICE_PANEL.post('post-add', { kind: data.kind, title: data.title, body: data.body || '', url: data.url || '' })
                .then(function (r) { if (!r.ok) { throw new Error(r.field || r.error); } render(); })
                .catch(function (e) { fail('راجع البيانات: ' + (e.message || '')); });
            return;
        }
        window.OFFICE_PANEL.post('log-add', { title: data.title, detail: data.detail || '' })
            .then(function (r) { if (!r.ok) { throw new Error(r.field || r.error); } render(); })
            .catch(function (e) { fail('راجع البيانات: ' + (e.message || '')); });
    });

    /* live state: one poller for every office page, loaded once */
    (function liveState() {
        if (window.OFFICE_STATE_LOADED) { return; }
        window.OFFICE_STATE_LOADED = true;
        var tag = document.createElement('script');
        tag.src = '/office/assets/state.js?v=20';
        tag.defer = true;
        document.head.appendChild(tag);
    })();

    /* الشغل الحالي: بيقرا من قاعدة المكتب نفسها (Supabase) ويرسمه في [data-work-slot] */
    (function workModule() {
        if (window.OFFICE_WORK_LOADED) { return; }
        window.OFFICE_WORK_LOADED = true;
        var tag = document.createElement('script');
        tag.src = '/office/assets/work.js?v=20';
        tag.defer = true;
        document.head.appendChild(tag);
    })();

    window.addEventListener('popstate', render);
    render();
})();
