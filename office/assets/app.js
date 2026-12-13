/* The office as a plain static site: same pages, no platform frame. */
(function () {
    'use strict';

    var D = window.OFFICE_DATA;
    var ar = D.arabicDigits;
    /* The office lives under /office on the brand site. */
    var OFFICE_BASE = '/office';
    window.OFFICE_BASE = OFFICE_BASE;

    /* ---------- icons: one 24px grid, 1.6 stroke, currentColor ---------- */
    var ICONS = {
        sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>',
        moon: '<path d="M20.6 14.6A8.6 8.6 0 0 1 9.4 3.4a8.6 8.6 0 1 0 11.2 11.2Z"/>',
        eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
        send: '<path d="M21.5 2.5 10.8 13.2"/><path d="M21.5 2.5 14.8 21.5l-4-8.3-8.3-4Z"/>',
        clapper: '<path d="M20.2 6.5 3 11.4l-.8-2.6c-.3-1.1.3-2.2 1.4-2.5l13.2-4c1-.3 2.1.3 2.4 1.3Z"/><path d="m6.4 5.6 3 3.8"/><path d="m12.4 3.8 3 3.9"/><path d="M3 11.4h18v7.6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
        pen: '<path d="M12.5 20.5H21"/><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7.3 18.7 3 20l1.3-4.3Z"/>',
        image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.6" cy="8.6" r="1.6"/><path d="m21 15.5-4.8-4.8L5 21"/>',
        bell: '<path d="M18 8.5a6 6 0 0 0-12 0c0 6.5-2.5 8.5-2.5 8.5h17S18 15 18 8.5Z"/><path d="M13.7 20.8a2 2 0 0 1-3.4 0"/>',
        chart: '<path d="M12 20.5V10.5"/><path d="M18 20.5V4"/><path d="M6 20.5v-4.5"/><path d="M2.5 20.5h19"/>',
        activity: '<path d="M21.5 12h-4l-3 8.5L9.5 3.5l-3 8.5h-4"/>',
        monitor: '<rect x="2.5" y="3.5" width="19" height="13" rx="2.5"/><path d="M8.5 21h7"/><path d="M12 16.5V21"/>',
        clipboard: '<path d="M15.5 4H17a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1.5"/><rect x="8.5" y="2" width="7" height="4" rx="1.2"/><path d="m9 13.5 2 2 4-4"/>',
        type: '<path d="M4.5 7.5v-3h15v3"/><path d="M12 4.5v15"/><path d="M8.5 19.5h7"/>',
        upload: '<path d="M20.5 15.5v3.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-3.5"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M12 4v12"/>',
        message: '<path d="M20.5 14.5a2 2 0 0 1-2 2H7.5l-4 3.5V5.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2Z"/>',
        film: '<rect x="2.5" y="2.5" width="19" height="19" rx="2.5"/><path d="M7.5 2.5v19"/><path d="M16.5 2.5v19"/><path d="M2.5 12h19"/><path d="M2.5 7.2h5"/><path d="M2.5 16.8h5"/><path d="M16.5 7.2h5"/><path d="M16.5 16.8h5"/>',
        layout: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 8.8h18"/><path d="M9.5 21V8.8"/>',
        bulb: '<path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8v2.2h7.6v-2.2A6.5 6.5 0 0 0 12 2.5Z"/><path d="M9.5 20h5"/><path d="M10.5 22h3"/>',
        video: '<rect x="2.5" y="6" width="13.5" height="12" rx="2.5"/><path d="m21.5 8.5-5.5 3.5 5.5 3.5Z"/>',
        sparkles: '<path d="m10 2.5 1.7 4.3 4.3 1.7-4.3 1.7L10 14.5 8.3 10.2 4 8.5l4.3-1.7Z"/><path d="m18 14 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1Z"/>',
        mic: '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M18.5 10.5v1a6.5 6.5 0 0 1-13 0v-1"/><path d="M12 18v3.5"/>',
        book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2.5H20v19H6.5A2.5 2.5 0 0 1 4 19V5a2.5 2.5 0 0 1 2.5-2.5Z"/>',
        music: '<path d="M9 17.5V5.2l11-2v12.3"/><circle cx="6" cy="17.5" r="3"/><circle cx="17" cy="15.5" r="3"/>',
        camera: '<path d="M14.5 4h-5L7 7H4.5a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H17Z"/><circle cx="12" cy="13" r="3.2"/>',
        newspaper: '<path d="M4.5 21.5H19a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v15.5a2 2 0 0 1-2 2Z"/><path d="M4.5 21.5a2 2 0 0 1-2-2V10h4"/><path d="M17.5 13.5h-7"/><path d="M14.5 17.5h-4"/><path d="M10.5 6h7v4.5h-7Z"/>',
        crown: '<path d="m2.5 7 4.3 4L12 4l5.2 7 4.3-4-2 11.5H4.5Z"/><path d="M4.5 21h15"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.5 2"/>',
        flag: '<path d="M5 21V4"/><path d="M5 4.5h9.5l-1.3 3.4 1.3 3.4H5"/><path d="M5 4.5h12l-1.5 6.8H5"/>',
        link: '<path d="M10.5 13.5a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11.7 6.6"/><path d="M13.5 10.5a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.4-1.4"/>',
        question: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.9.6c0 1.7-2.5 2-2.5 3.6"/><path d="M12 17.2h.01"/>',
        alert: '<path d="M12 3.5 21 19.5H3Z"/><path d="M12 9.5v4.2"/><path d="M12 16.9h.01"/>',
        check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.2 2.6 2.6L16 9.4"/>',
        radio: '<circle cx="12" cy="12" r="2.4"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4"/><path d="M16.2 16.2a6 6 0 0 0 0-8.4"/><path d="M4.9 4.9a10 10 0 0 0 0 14.2"/><path d="M19.1 19.1a10 10 0 0 0 0-14.2"/>',
        dot: '<circle cx="12" cy="12" r="3.2"/>'
    };

    function icon(name, size) {
        var body = ICONS[name] || ICONS.dot;
        var s = size || 18;
        return '<svg class="office-icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
    }

    var DEPT_ICONS = { review: 'eye', publishing: 'send', production: 'clapper', content: 'pen', visual: 'image', follow: 'bell', numbers: 'chart', 'gen-tools': 'sparkles' };
    var PERSON_ICONS = {
        'رقم ١': 'monitor', 'رقم ٢': 'clipboard', 'مدقق عربي': 'type', 'المنفّذ': 'upload', 'مسؤول التعليقات': 'message',
        'الاستوديو': 'film', 'مصمم الغلاف': 'layout', 'الكاتب': 'pen', 'باحث أفكار': 'bulb', 'Google Flow (Veo)': 'video',
        'Dreamina': 'image', 'Meta Muse': 'sparkles', 'Wan 2.2': 'clapper', 'FLUX': 'image', 'Gemini TTS Rasalgethi': 'mic',
        'NotebookLM': 'book', 'Stable Audio': 'music', 'Pixabay': 'camera', 'مراقب الأخبار': 'newspaper', 'ناشر القرآن': 'book',
        'صاحب الأرقام': 'activity'
    };

    /* ---------- small helpers ---------- */
    function esc(value) {
        return String(value === undefined || value === null ? '' : value)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    /* Latin words, handles and paths inside an Arabic line: keep them left-to-right. */
    function ltr(value) {
        return String(value).replace(/([@\/]?[A-Za-z][A-Za-z0-9_.\-]*\/?[A-Za-z0-9_.\-\/]*)/g, function (match) {
            return '<bdi dir="ltr">' + match + '</bdi>';
        });
    }
    function txt(value) { return ltr(esc(value)); }
    function bdi(value) { return '<bdi>' + txt(value) + '</bdi>'; }
    function two(n) { return (n < 10 ? '0' : '') + n; }
    var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    function clock(iso) {
        var d = new Date(iso);
        if (isNaN(d.getTime())) { return ''; }
        return window.OFFICE_DATA.arabicDigits(two(d.getHours()) + ':' + two(d.getMinutes()));
    }
    function fmtDateTime(iso) {
        if (!iso) { return ''; }
        var d = new Date(iso);
        if (isNaN(d.getTime())) { return String(iso); }
        var ad = window.OFFICE_DATA.arabicDigits;
        return ad(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' ' + ad(d.getFullYear()) + ' · <bdi dir="ltr">' + clock(iso) + '</bdi>';
    }
    /* A tool or agent that is stopped, waiting on something, or blocked reads red, not amber.
       Owner's rule (12 Dec): موقوف / واقف / محتاج حاجة => red badge and red dot. متاح stays as it is. */
    var STOP_WORDS = /موقوف|واقف|محتاج|موقوفة|واقفة/;
    function toneOf(label, tone) { return STOP_WORDS.test(String(label || '')) ? 'stop' : tone; }
    function chip(label, tone) { return '<span class="office-chip is-' + esc(toneOf(label, tone)) + '">' + esc(label) + '</span>'; }
    function legend(label, state) { return '<span class="office-legend is-' + esc(STOP_WORDS.test(String(label || '')) ? 'stop' : state) + '">' + esc(label) + '</span>'; }
    var WA = '201002524186';
    var TG = 'https://t.me/instinct_telegram_bot';
    function replyText(topic, page) {
        return 'بخصوص ' + topic + ' في المكتب' + (page ? ' — صفحة ' + page : '') + ': ';
    }
    function replyHref(topic, page) {
        return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(replyText(topic, page));
    }
    function replyButton(topic, page) {
        return replyPicker(topic, page);
    }
    function replyPicker(topic, page) {
        return '<button type="button" class="office-reply" data-reply="' + esc(topic) + '" data-page="' + esc(page || '') + '">رد</button>';
    }
    function replySheet(topic, page) {
        var text = replyText(topic, page);
        var enc = encodeURIComponent(text);
        return '<div class="office-sheet-mask" data-reply-close></div>' +
            '<div class="office-reply-sheet" role="dialog" aria-label="رد على ' + esc(topic) + '">' +
            '<p class="office-reply-title">رد على: ' + bdi(topic) + '</p>' +
            '<a class="office-reply-opt" href="https://wa.me/' + WA + '?text=' + enc + '" target="_blank" rel="noreferrer">واتساب</a>' +
            '<a class="office-reply-opt" href="' + TG + '?text=' + enc + '" target="_blank" rel="noreferrer">تليجرام</a>' +
            '<button type="button" class="office-reply-opt" data-reply-copy="' + esc(text) + '">تطبيق إنستنت — انسخ النص</button>' +
            '<p class="office-reply-note">تليجرام بيفتح البوت ومعاه النص لو التطبيق بيقبلها؛ لو مالقيتش النص، انسخه من هنا والصقه.</p>' +
            '<button type="button" class="office-reply-close" data-reply-close>إلغاء</button>' +
            '</div>';
    }
    function themeToggle() {
        var dark = document.documentElement.getAttribute('data-theme') === 'dark';
        var label = dark ? 'الوضع النهاري' : 'الوضع الليلي';
        return '<button type="button" class="office-theme" data-theme-toggle aria-label="' + label + '" title="' + label + '">' + icon(dark ? 'sun' : 'moon', 16) + '</button>';
    }
    function bar(badgeIcon) {
        return '<div class="office-dept-bar"><a href="/" class="office-back">رجوع للمكتب</a><span class="office-bar-end">' + themeToggle() + '<span class="office-icon-badge">' + icon(badgeIcon, 18) + '</span></span></div>';
    }
    function header(title, fact, intro) {
        return '<header class="pg-header"><h1 class="pg-title">' + txt(title) + '</h1>' +
            (fact ? '<p class="pg-fact">' + txt(fact) + '</p>' : '') +
            (intro ? '<p class="pg-intro">' + txt(intro) + '</p>' : '') + '</header>';
    }
    function group(label, heading, inner) {
        return '<section class="pg-group"><p class="pg-label">' + txt(label) + '</p><h2 class="pg-heading">' + txt(heading) + '</h2>' + inner + '</section>';
    }
    function closing(text) { return '<p class="pg-closing">' + txt(text) + '</p>'; }

    window.OFFICE_UI = { icon: icon, esc: esc, txt: txt, bdi: bdi, fmtDateTime: fmtDateTime, clock: clock, ltr: ltr, chip: chip, legend: legend, replyButton: replyButton, replyHref: replyHref, replyPicker: replyPicker, replySheet: replySheet, replyText: replyText, themeToggle: themeToggle, bar: bar, header: header, group: group, closing: closing, DEPT_ICONS: DEPT_ICONS, PERSON_ICONS: PERSON_ICONS };
})();
