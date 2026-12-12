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
            if (slot && agent.state_label && slot.textContent.trim() !== pad(agent.state_label)) {
                slot.textContent = pad(agent.state_label);
                flash(slot);
            }
            var last = card.querySelector('[data-agent-last]');
            if (last && agent.last && last.textContent.trim() !== pad(agent.last)) {
                last.textContent = pad(agent.last);
                flash(last);
            }
        });
    }

    function apply(data) {
        var stamp = stampOf(data);
        if (stamp && stamp === lastStamp) { return; }
        lastStamp = stamp;
        lastData = data;
        showClock(stamp, data && data.source_label ? data.source_label : '');
        applyTasks(data && data.tasks);
        applyAgents(data && data.agents);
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
