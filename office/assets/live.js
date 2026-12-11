/* /live: the office log, read from /data/live.json on the same origin every 5 seconds. */
(function () {
    'use strict';
    var D = window.OFFICE_DATA;
    var U = window.OFFICE_UI;
    var icon = U.icon, esc = U.esc, txt = U.txt, bdi = U.bdi, bar = U.bar, header = U.header, group = U.group, closing = U.closing;
    var ar = D.arabicDigits;

    var LIVE_URL = OFFICE_BASE + '/api/live';
    var FALLBACK_URL = OFFICE_BASE + '/data/live.json';
    var POLL_MS = 5000;
    var KEEP = 500;
    var SHOW = 50;

    var TYPES = {
        'طلب': { cls: 'request', icon: 'message' },
        'أمر': { cls: 'order', icon: 'send' },
        'تنفيذ': { cls: 'done', icon: 'check' },
        'مشكلة': { cls: 'problem', icon: 'alert' },
        'قرار': { cls: 'decision', icon: 'flag' }
    };

    var timer = null;
    var lastRaw = null;
    var state = { status: 'loading', events: [], updatedAt: '', error: '' };

    function two(n) { return (n < 10 ? '0' : '') + n; }

    /* Every time on this page is Cairo time, whatever the phone or the browser is set to. */
    var CAIRO = 'Africa/Cairo';
    var clockFormat = new Intl.DateTimeFormat('en-GB', { timeZone: CAIRO, hour: '2-digit', minute: '2-digit', hour12: false });
    var dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: CAIRO, year: 'numeric', month: '2-digit', day: '2-digit' });
    var shortDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: CAIRO, day: '2-digit', month: '2-digit' });

    function clockOf(iso) {
        var d = new Date(iso);
        if (isNaN(d.getTime())) { return ''; }
        return ar(clockFormat.format(d));
    }

    function cairoDay(iso) {
        var d = new Date(iso);
        if (isNaN(d.getTime())) { return ''; }
        return dayFormat.format(d);
    }

    function isToday(iso) {
        return cairoDay(iso) !== '' && cairoDay(iso) === cairoDay(new Date().toISOString());
    }

    function dayLabel(iso) {
        var d = new Date(iso);
        if (isNaN(d.getTime())) { return ''; }
        return ar(shortDayFormat.format(d));
    }

    /* Keep only real events: a line without a time is not a log line. */
    function clean(events) {
        var out = [];
        (events || []).forEach(function (e) {
            if (!e || !e.time) { return; }
            var t = new Date(e.time);
            if (isNaN(t.getTime())) { return; }
            var type = TYPES[e.type] ? e.type : 'تنفيذ';
            out.push({ time: e.time, ts: t.getTime(), type: type, who: e.who || 'مش مسجل', text: e.text || '' });
        });
        out.sort(function (a, b) { return b.ts - a.ts; });
        return out.slice(0, KEEP);
    }

    function counters(events) {
        var counts = { 'طلب': 0, 'أمر': 0, 'تنفيذ': 0, 'مشكلة': 0, 'قرار': 0 };
        events.forEach(function (e) { if (isToday(e.time)) { counts[e.type] += 1; } });
        return counts;
    }

    function statusLine() {
        if (state.status === 'down') {
            return '<div class="office-live-status is-down">' + icon('alert', 14) + '<span>السجل واقف</span>' +
                '<span class="office-live-status-note">' + esc(state.error || 'مش قادر أقرا الملف دلوقتي.') + '</span></div>';
        }
        if (state.status === 'loading') {
            return '<div class="office-live-status is-loading">' + icon('radio', 14) + '<span>بيقرا السجل…</span></div>';
        }
        return '<div class="office-live-status is-live">' + icon('radio', 14) + '<span>شغال</span>' +
            '<span class="office-live-status-note">آخر تحديث: <bdi dir="ltr">' + clockOf(state.updatedAt) + '</bdi></span></div>';
    }

    function rowsHtml(events) {
        if (state.status === 'down') {
            return '<p class="office-live-empty">مش هعرض سطور قديمة على إنها لايف. أول ما الملف يرجع، السطور هتنزل هنا لوحدها.</p>';
        }
        if (!events.length) {
            return '<p class="office-live-empty">مفيش سطور لسه.</p>';
        }
        return '<ul class="office-live-list">' + events.slice(0, SHOW).map(function (e) {
            var t = TYPES[e.type];
            return '<li class="office-live-row is-' + t.cls + '">' +
                '<div class="office-live-row-top">' +
                '<span class="office-live-time"><bdi dir="ltr">' + clockOf(e.time) + '</bdi>' + (isToday(e.time) ? '' : ' · <bdi dir="ltr">' + dayLabel(e.time) + '</bdi>') + '</span>' +
                '<span class="office-live-type">' + icon(t.icon, 13) + esc(e.type) + '</span>' +
                '<span class="office-live-who">' + bdi(e.who) + '</span>' +
                '</div>' +
                '<p class="office-live-text">' + bdi(e.text) + '</p></li>';
        }).join('') + '</ul>';
    }

    function countsHtml(events) {
        var c = counters(events);
        var order = ['طلب', 'أمر', 'تنفيذ', 'مشكلة', 'قرار'];
        return '<div class="office-live-counts">' + order.map(function (type) {
            var t = TYPES[type];
            return '<span class="office-live-count is-' + t.cls + '">' + icon(t.icon, 13) + esc(type) + ' <b>' + ar(c[type]) + '</b></span>';
        }).join('') + '</div>';
    }

    function shell() {
        return bar('radio') +
            header('السجل المباشر', 'بيتحدث كل ٥ ثواني · آخر ٥٠ سطر · التوقيت بتوقيت القاهرة', 'كل طلب وأمر وتنفيذ ومشكلة وقرار بيتسجل هنا بلحظته. السطور بتيجي من ملف السجل اللي على نفس الصفحة، ومفيش سطر من غير وقت.') +
            '<div id="live-status"></div>' +
            group('النهاردة', 'عدّاد النهاردة', '<div id="live-counts"></div>') +
            '<section class="pg-group"><p class="pg-label">آخر السطور</p><h2 class="pg-heading">الأحدث فوق</h2><div id="live-list"></div></section>' +
            closing('بيتحدث كل ٥ ثواني. لو الملف مش موجود أو الشبكة وقعت، الصفحة بتقول «السجل واقف» بدل ما تعرض سطور قديمة كإنها لايف.');
    }

    function paint() {
        var statusEl = document.getElementById('live-status');
        var listEl = document.getElementById('live-list');
        var countsEl = document.getElementById('live-counts');
        if (!statusEl || !listEl || !countsEl) { return; }
        statusEl.innerHTML = statusLine();
        listEl.innerHTML = rowsHtml(state.events);
        countsEl.innerHTML = countsHtml(state.events);
    }

    function grab(url) {
        return fetch(url + (url.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' })
            .then(function (response) {
                if (!response.ok) { throw new Error('الرد ' + response.status); }
                return response.text();
            });
    }

    function read() {
        return grab(LIVE_URL)
            .catch(function () { return grab(FALLBACK_URL); })
            .then(function (text) { return text; })
            .then(function (text) {
                if (text === lastRaw) { return; }
                lastRaw = text;
                var payload = JSON.parse(text);
                state.events = clean(payload.events);
                state.updatedAt = payload.updatedAt || (state.events[0] && state.events[0].time) || '';
                state.status = 'live';
                state.error = '';
                paint();
            })
            .catch(function (error) {
                if (state.status === 'down' && lastRaw !== null) { return; }
                state.status = 'down';
                state.error = error && error.message ? 'الملف مش متاح.' : '';
                paint();
            });
    }

    function start() {
        stop();
        read();
        timer = setInterval(function () {
            if (document.hidden) { return; }
            read();
        }, POLL_MS);
    }

    function stop() {
        if (timer) { clearInterval(timer); timer = null; }
    }

    function onVisible() {
        if (!document.hidden) { read(); }
    }

    window.OFFICE_LIVE = {
        render: function () { return shell(); },
        start: function () { document.addEventListener('visibilitychange', onVisible); start(); },
        stop: function () { document.removeEventListener('visibilitychange', onVisible); stop(); }
    };
})();
