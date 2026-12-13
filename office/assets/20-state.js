/* Live office state: reads /office/api/state every 5 seconds and patches the page in place.
   It never re-renders, never scrolls, and never touches a field the user is typing in.
   If nothing real has been written yet, it says so instead of pretending to be live. */
(function () {
    'use strict';
    var POLL_MS = 5000;
    var ENDPOINT = '/office/api/state';
    var lastStamp = null;
    var lastData = null;
    var failures = 0;

    var CAIRO = 'Africa/Cairo';
    var clock = new Intl.DateTimeFormat('en-GB', { timeZone: CAIRO, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

    function pad(text) { return String(text == null ? '' : text); }

    function stampOf(data) {
        if (!data) { return ''; }
        return data.updated_at || data.updatedAt || '';
    }

    function ensureBox() {
        var box = document.querySelector('[data-live-clock]');
        if (box) { return box; }
        var style = document.createElement('style');
        style.textContent = '[data-live-wrap]{position:fixed;inset-inline-start:12px;bottom:12px;z-index:40;display:flex;gap:6px;align-items:center;' +
            'padding:6px 10px;border-radius:999px;font:12px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;' +
            'background:color-mix(in srgb, var(--ds-surface,#fff) 88%, transparent);color:var(--ds-ink-2,#555);' +
            'border:1px solid color-mix(in srgb, currentColor 18%, transparent);box-shadow:0 2px 10px rgba(0,0,0,.08)}' +
            '[data-live-clock][data-live-empty]{opacity:.85}[data-live-clock][data-live-stale]{color:#a33}' +
            '.is-fresh{animation:officeFresh 1.6s ease-out}@keyframes officeFresh{0%{background:rgba(255,214,102,.55)}100%{background:transparent}}' +
            '@media (prefers-reduced-motion: reduce){.is-fresh{animation:none}}';
        document.head.appendChild(style);
        var wrap = document.createElement('div');
        wrap.setAttribute('data-live-wrap', '');
        wrap.innerHTML = '<span aria-hidden="true">●</span><span>آخر تحديث: </span><span data-live-clock></span>';
        document.body.appendChild(wrap);
        return wrap.querySelector('[data-live-clock]');
    }

    function showClock(iso, label) {
        var box = ensureBox();
        if (!box) { return; }
        var text = '';
        if (iso) {
            var d = new Date(iso);
            text = isNaN(d.getTime()) ? '' : clock.format(d);
        }
        if (!text) {
            box.textContent = 'مفيش تحديث مسجّل';
            box.setAttribute('data-live-empty', '1');
            return;
        }
        box.removeAttribute('data-live-empty');
        box.textContent = text + (label ? ' · ' + label : '');
    }

    function flash(node) {
        if (!node || !node.classList) { return; }
        node.classList.remove('is-fresh');
        void node.offsetWidth;
        node.classList.add('is-fresh');
        window.setTimeout(function () { node.classList.remove('is-fresh'); }, 1800);
    }

    function setChip(holder, label, tone) {
        var chip = holder.querySelector('[data-chip]') || holder.querySelector('.chip');
        if (!chip) { return; }
        var next = pad(label);
        if (chip.textContent.trim() === next) { return; }
        chip.textContent = next;
        if (tone) { chip.setAttribute('data-tone', tone); }
        flash(chip);
    }

    function applyTasks(tasks) {
        (tasks || []).forEach(function (task) {
            if (!task || !task.name) { return; }
            var row = document.querySelector('[data-task="' + String(task.name).replace(/"/g, '\\"') + '"]');
            if (!row) { return; }
            if (task.chip) { setChip(row, task.chip.label || task.chip, task.chip.tone); }
            else if (task.state) { setChip(row, task.state); }
        });
    }

    function applyAgents(agents) {
        (agents || []).forEach(function (agent) {
            if (!agent || !agent.name) { return; }
            var card = document.querySelector('[data-agent="' + String(agent.name).replace(/"/g, '\\"') + '"]');
            if (!card) { return; }
            var slot = card.querySelector('[data-agent-state]');
            var label = agent.state_label || agent.state;
            if (slot && label) {
                var chip = slot.querySelector('[data-chip]');
                if (chip) {
                    if (chip.textContent.trim() !== pad(label)) {
                        chip.textContent = pad(label);
                        if (agent.tone) { chip.setAttribute('data-tone', agent.tone); }
                        flash(chip);
                    }
                } else if (slot.textContent.trim() !== pad(label)) {
                    slot.textContent = pad(label);
                    flash(slot);
                }
            }
            var last = card.querySelector('[data-agent-last]');
            if (last && agent.last && last.textContent.trim() !== pad(agent.last)) {
                last.textContent = pad(agent.last);
                flash(last);
            }
        });
    }

    /* أدوات التوليد في شاشة المكتب: صف لكل أداة [data-tool]، الحالة في [data-tool-state] والدليل في [data-tool-when]. */
    function applyTools(tools) {
        (tools || []).forEach(function (tool) {
            if (!tool || !tool.id) { return; }
            var row = document.querySelector('[data-tool="' + String(tool.id).replace(/"/g, '\\"') + '"]');
            if (!row) { return; }
            var label = tool.state_label || tool.state;
            var holder = row.querySelector('[data-tool-state]');
            if (holder && label) {
                var chip = holder.querySelector('[data-chip]');
                if (chip) {
                    if (chip.textContent.trim() !== pad(label)) {
                        chip.textContent = pad(label);
                        if (tool.tone) { chip.setAttribute('data-tone', tool.tone); }
                        flash(chip);
                    }
                } else if (holder.textContent.trim() !== pad(label)) {
                    holder.textContent = pad(label);
                    flash(holder);
                }
            }
            var when = row.querySelector('[data-tool-when]');
            if (when && tool.last && when.textContent.trim() !== pad(tool.last)) {
                when.textContent = pad(tool.last);
                flash(when);
            }
        });
    }

    var KIND_TONE = { 'نشر': 'live', 'بناء': 'live', 'قرار': 'wait', 'ملف': 'off', 'مشكلة': 'zero', 'تنفيذ': 'live' };

    function pathIs(prefix) {
        var p = location.pathname.replace(/\/+$/, '');
        return p === prefix;
    }

    function timeOf(iso) {
        var d = new Date(iso);
        if (isNaN(d.getTime())) { return ''; }
        return clock.format(d);
    }

    function eventRow(e) {
        var row = document.createElement('li');
        row.className = 'office-event-row';
        row.style.cssText = 'display:flex;gap:8px;align-items:baseline;padding:6px 0;border-bottom:1px solid rgba(0,0,0,.06)';
        var badge = document.createElement('span');
        badge.textContent = e.kind || 'تنفيذ';
        badge.style.cssText = 'flex:0 0 auto;font-size:11px;padding:1px 8px;border-radius:999px;border:1px solid rgba(0,0,0,.14)';
        if (KIND_TONE[e.kind] === 'zero') { badge.style.borderColor = '#b33'; badge.style.color = '#b33'; }
        var body = document.createElement('span');
        body.style.cssText = 'flex:1 1 auto;font-size:13px;line-height:1.6';
        body.textContent = e.title + (e.detail ? ' — ' + e.detail : '');
        var when = document.createElement('span');
        when.style.cssText = 'flex:0 0 auto;font-size:11px;opacity:.7;direction:ltr';
        when.textContent = timeOf(e.at);
        row.appendChild(badge); row.appendChild(body); row.appendChild(when);
        return row;
    }

    function renderEvents(events) {
        if (!events || !events.length) { return; }
        var host = document.querySelector('[data-live-events]');
        if (!host) {
            if (!(pathIs('/office') || pathIs('/office/log'))) { return; }
            var app = document.getElementById('app');
            if (!app) { return; }
            host = document.createElement('section');
            host.setAttribute('data-live-events', '');
            host.style.cssText = 'margin:0 0 18px';
            var title = document.createElement('p');
            title.textContent = pathIs('/office/log') ? 'الأحداث (آخر ١٠٠)' : 'آخر الأحداث';
            title.style.cssText = 'font-weight:600;margin:0 0 6px';
            host.appendChild(title);
            var list = document.createElement('ul');
            list.style.cssText = 'list-style:none;margin:0;padding:0';
            host.appendChild(list);
            app.insertBefore(host, app.firstChild);
        }
        var ul = host.querySelector('ul');
        if (!ul) { return; }
        var limit = pathIs('/office/log') ? 100 : 5;
        var next = document.createDocumentFragment();
        events.slice(0, limit).forEach(function (e) { next.appendChild(eventRow(e)); });
        var changed = ul.childElementCount !== Math.min(events.length, limit);
        ul.textContent = '';
        ul.appendChild(next);
        if (changed) { flash(ul); }
    }

    function apply(data) {
        var stamp = stampOf(data);
        if (stamp && stamp === lastStamp) { return; }
        lastStamp = stamp;
        lastData = data;
        showClock(stamp, data && data.source_label ? data.source_label : '');
        applyTasks(data && data.tasks);
        applyAgents(data && data.agents);
        applyTools(data && data.tools);
        renderEvents(data && data.events);
        document.documentElement.setAttribute('data-live-state', stamp ? 'on' : 'empty');
    }

    function poll() {
        fetch(ENDPOINT + '?t=' + Date.now(), { credentials: 'same-origin', cache: 'no-store' })
            .then(function (r) { if (!r.ok) { throw new Error('http ' + r.status); } return r.json(); })
            .then(function (data) { failures = 0; apply(data); })
            .catch(function () {
                failures += 1;
                var box = ensureBox();
                if (box && failures >= 2 && lastData) { box.setAttribute('data-live-stale', '1'); }
            });
    }

    function start() {
        poll();
        window.setInterval(poll, POLL_MS);
        document.addEventListener('visibilitychange', function () { if (!document.hidden) { poll(); } });
    }

    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); }
    else { start(); }
})();
