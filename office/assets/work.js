/* «الشغل الحالي»: بيقرا من قاعدة المكتب نفسها (عن طريق الـAPI المسموح) وبيرسم تلات حاجات:
 *   ١) الحلقة الجارية  — بنود panel_work اللي حالتها «جاري».
 *   ٢) مشاهدها         — الفيديوهات اللي عليها شغل دلوقتي من office_videos.
 *   ٣) مستني موافقتك   — كل بند حالته فيها «مستني موافقته» أو «مستني ردك»، ومعاه panel_open.
 * مفيش حاجة هنا مكتوبة بالإيد: اللي مش في القاعدة مكتوب إنه مش موجود، واللي القاعدة ما بترجّعهوش
 * بيبان إن القراءة فشلت بدل ما يبان كأنه فاضي.
 */
(function () {
    'use strict';
    var U = window.OFFICE_UI;
    var D = window.OFFICE_DATA;
    var icon = U.icon, esc = U.esc, bdi = U.bdi, txt = U.txt;
    var ar = D.arabicDigits;
    var B = '/office';

    var CAIRO = 'Africa/Cairo';
    var dayFmt = new Intl.DateTimeFormat('en-GB', { timeZone: CAIRO, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });

    function when(value) {
        if (!value) { return ''; }
        var d = new Date(value);
        if (isNaN(d.getTime())) { return esc(String(value)); }
        return '<bdi dir="ltr">' + ar(dayFmt.format(d)) + '</bdi>';
    }
    function newest(list, keys) {
        var best = '';
        (list || []).forEach(function (row) {
            (keys || ['updated', 'created_at']).forEach(function (k) {
                var v = row && row[k];
                if (!v) { return; }
                var t = Date.parse(v);
                if (isNaN(t)) { return; }
                if (!best || t > Date.parse(best)) { best = v; }
            });
        });
        return best;
    }
    function get(action) {
        return fetch(B + '/api/panel/' + action + '?t=' + Date.now(), { cache: 'no-store', credentials: 'same-origin' })
            .then(function (r) { return r.json(); })
            .then(function (j) { if (!j.ok) { throw new Error(j.error || 'read'); } return j.data || []; });
    }
    function has(value, word) { return String(value || '').indexOf(word) >= 0; }

    function row(title, line, meta) {
        return '<li class="work-row"><p class="work-row-title">' + bdi(title) + '</p>' +
            (line ? '<p class="work-row-line">' + bdi(line) + '</p>' : '') +
            (meta ? '<p class="work-row-meta">' + meta + '</p>' : '') + '</li>';
    }

    function block(label, heading, inner, emptyText) {
        return '<section class="work-block"><p class="work-label">' + esc(label) + '</p>' +
            '<h3 class="work-heading">' + esc(heading) + '</h3>' +
            (inner || '<p class="work-empty">' + esc(emptyText) + '</p>') + '</section>';
    }

    function render(data) {
        var work = data.work || [], videos = data.videos || [], open = data.open || [];

        var running = work.filter(function (r) { return has(r.status, 'جاري'); });
        var runningHtml = running.map(function (r) {
            return row(r.title, r.latest || r.done, 'آخر تحديث: ' + when(r.updated));
        }).join('');

        var scenes = videos.filter(function (v) { return has(v.state, 'شغال عليه') || has(v.state, 'بيتطور'); });
        var scenesHtml = scenes.slice(0, 8).map(function (v) {
            var bits = [];
            if (v.kind) { bits.push(v.kind); }
            if (v.seconds) { bits.push(ar(String(Math.round(v.seconds))) + ' ث'); }
            if (v.size) { bits.push(v.size); }
            return row(v.title, v.note, (bits.length ? bits.join(' · ') + ' — ' : '') + 'الحالة: ' + v.state + ' · ' + when(v.created_at));
        }).join('');

        var waiting = [];
        videos.forEach(function (v) {
            if (has(v.state, 'مستني موافقته') || has(v.state, 'مستني موافق')) {
                waiting.push(row(v.title, v.note || v.state, 'من الفيديوهات · ' + when(v.created_at)));
            }
        });
        work.forEach(function (r) {
            if (has(r.status, 'مستني ردك') || has(r.status, 'مستني موافق')) {
                waiting.push(row(r.title, r.latest || r.done, 'من شغل المساعد · ' + when(r.updated)));
            }
        });
        open.forEach(function (o) {
            waiting.push(row(o.name, o.detail, 'من قائمة المعلّق'));
        });

        var stamp = newest(work.concat(videos), ['updated', 'created_at']);
        var stampMs = stamp ? Date.parse(stamp) : NaN;
        var stale = !isNaN(stampMs) && (Date.now() - stampMs) > 24 * 3600 * 1000;
        var staleNote = stale
            ? '<p style="margin:0 0 10px;padding:8px 10px;border-radius:12px;background:var(--ds-danger-wash);color:var(--ds-danger);font-size:12px;line-height:1.7">' +
              'آخر تحديث في القاعدة أقدم من ٢٤ ساعة (' + when(stamp) + '). البنود اللي تحت زي ما هي متسجلة آخر مرة، مش حالة لحظية — محتاجة تحديث من المساعد.</p>'
            : '';
        /* مقفول افتراضيًا: سطر واحد بس، والدوس عليه بيفتح المحتوى ويقفله. */
        return '<div class="work-card is-collapsed" data-work-card>' +
            '<button type="button" class="work-toggle" data-work-toggle aria-expanded="false" aria-controls="work-body">' +
            '<span class="work-title">' + icon('clipboard', 18) + 'الشغل الحالي</span>' +
            '<span class="work-src">' + (stamp ? 'آخر بند: ' + when(stamp) : '') + '</span>' +
            '<span class="work-arrow" aria-hidden="true">▾</span>' +
            '</button>' +
            '<div class="work-body" id="work-body" data-work-body hidden>' +
            staleNote +
            block('١', 'الحلقة الجارية', runningHtml, 'مفيش بند حالته «جاري» في القاعدة دلوقتي.') +
            block('٢', 'مشاهدها', scenesHtml, 'مفيش فيديو عليه شغل مفتوح في القاعدة دلوقتي.') +
            block('٣', 'مستني موافقتك', waiting.slice(0, 10).map(function (h) { return h; }).join(''), 'مفيش حاجة مستنية موافقة في القاعدة دلوقتي.') +
            '<p class="work-note">البنود دي متقراة من قاعدة المكتب نفسها (شغل المساعد + الفيديوهات + المعلّق)، مش مكتوبة هنا. ' +
            'اللي مش موجود في القاعدة بيبان «مفيش»، ومش بيتخمّن.</p>' +
            '</div></div>';
    }

    function paint(html) {
        var slot = document.querySelector('[data-work-slot]');
        if (!slot) { return; }
        slot.innerHTML = html;
    }

    function start() {
        var slot = document.querySelector('[data-work-slot]');
        if (!slot || slot.getAttribute('data-work-state') === 'loading') { return; }
        slot.setAttribute('data-work-state', 'loading');
        slot.innerHTML = '<div class="work-card"><p class="work-note">بيقرا الشغل الحالي من قاعدة المكتب…</p></div>';
        Promise.all([get('work'), get('videos'), get('open')]).then(function (out) {
            slot.setAttribute('data-work-state', 'ready');
            paint(render({ work: out[0], videos: out[1], open: out[2] }));
        }).catch(function (error) {
            slot.setAttribute('data-work-state', 'failed');
            paint('<div class="work-card"><p class="work-empty">مقدرتش أقرا الشغل الحالي من القاعدة دلوقتي: ' +
                esc(String((error && error.message) || error)) + '</p>' +
                '<p class="work-note">مش هعرض بنود من دماغي. جرّب تحديث الصفحة، ولو فضلت واقفة يبقى الـAPI هو اللي واقع.</p></div>');
        });
    }

    /* فتح وقفل التاب: دوسة واحدة، ومفيش أي حاجة تانية بتتغير في الصفحة. */
    function onToggle(event) {
        var button = event.target.closest ? event.target.closest('[data-work-toggle]') : null;
        if (!button) { return; }
        var card = button.closest('[data-work-card]');
        if (!card) { return; }
        var body = card.querySelector('[data-work-body]');
        var arrow = button.querySelector('.work-arrow');
        var open = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', open ? 'false' : 'true');
        if (body) { body.hidden = open; }
        card.classList.toggle('is-collapsed', open);
        if (arrow) { arrow.textContent = open ? '▾' : '▴'; }
    }
    if (!window.OFFICE_WORK_TOGGLE) {
        window.OFFICE_WORK_TOGGLE = true;
        document.addEventListener('click', onToggle, false);
    }

    window.OFFICE_WORK = { start: start, render: render };

    function boot() {
        if (document.querySelector('[data-work-slot]')) { start(); }
    }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', boot); }
    else { boot(); }
})();
