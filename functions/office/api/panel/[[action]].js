/* The office's one door to Supabase.
 *
 * Nothing the browser sends can choose a table, a column list or a filter: every action below is a
 * fixed query written here. Reads are GET, the five writes are POST with their own field checks.
 * The service key lives only in this Function's environment and never leaves the server.
 */

const SUPABASE = 'https://tqkwiwahdyqztavqopge.supabase.co';

const READS = {
    stats: { path: 'panel_stats?select=*&order=sort.asc,id.asc' },
    problems: { path: 'panel_problems?select=*&order=detected_at.desc.nullslast,id.desc' },
    orders: { path: 'panel_orders?select=*&order=sort.asc,id.asc' },
    tasks: { path: 'panel_tasks?select=*&order=sort.asc,id.asc' },
    open: { path: 'panel_open?select=*&order=sort.asc,id.asc' },
    work: { path: 'panel_work?select=*&order=sort.asc,id.asc' },
    accounts: { path: 'panel_accounts?select=*&order=sort.asc,id.asc' },
    log: { path: 'panel_log?select=*&order=created_at.desc&limit=60' },
    quiz: { path: 'site_quiz?select=*&order=sort.asc,id.asc' },
    meta: { path: 'site_meta?select=*&order=key.asc' },
    videoNumbers: { path: 'site_video_numbers?select=*' },
    videos: { path: 'office_videos?select=*&order=sort.asc,id.asc' },
    siteStats: { compute: 'stats' }
};


/* The same numbers get_stats returns, computed here from site_events with the same definitions:
 * Cairo days, 60-day window, views = kind 'view', clicks = kind 'click', distinct visitors by vid. */
const cairoDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' });

function dayOf(ts) { return cairoDay.format(new Date(ts)); }

function shiftDay(day, days) {
    const d = new Date(day + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}

async function siteEvents(env) {
    const since = new Date(Date.now() - 60 * 86400000).toISOString();
    const rows = [];
    for (let page = 0; page < 12; page += 1) {
        const batch = await supabase(env,
            'site_events?select=kind,path,target,plat,vid,ts&ts=gt.' + encodeURIComponent(since) +
            '&order=ts.asc&limit=1000&offset=' + (page * 1000));
        if (!Array.isArray(batch) || !batch.length) { break; }
        rows.push(...batch);
        if (batch.length < 1000) { break; }
    }
    return rows;
}

async function computeStats(env) {
    const rows = await siteEvents(env);
    const today = cairoDay.format(new Date());
    const d7 = shiftDay(today, -7);
    const d30 = shiftDay(today, -30);
    const d14 = shiftDay(today, -14);

    const visitors = { today: new Set(), d7: new Set(), d30: new Set() };
    let viewsToday = 0, views7 = 0, views30 = 0;
    const pages = new Map(), videos = new Map(), plats = new Map(), days = new Map();

    rows.forEach((row) => {
        const d = dayOf(row.ts);
        if (row.kind === 'view') {
            if (d === today) { viewsToday += 1; if (row.vid) { visitors.today.add(row.vid); } }
            if (d > d7) { views7 += 1; if (row.vid) { visitors.d7.add(row.vid); } }
            if (d > d30) {
                views30 += 1;
                if (row.vid) { visitors.d30.add(row.vid); }
                const key = row.path || '';
                pages.set(key, (pages.get(key) || 0) + 1);
            }
        }
        if (row.kind === 'click' && d > d30) {
            const target = row.target || '';
            videos.set(target, (videos.get(target) || 0) + 1);
            const plat = row.plat || '';
            plats.set(plat, (plats.get(plat) || 0) + 1);
        }
        if (d > d14) {
            const entry = days.get(d) || { v: 0, u: new Set() };
            if (row.kind === 'view') { entry.v += 1; if (row.vid) { entry.u.add(row.vid); } }
            days.set(d, entry);
        }
    });

    const top = (map, keyName, limit) => Array.from(map.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit || 100)
        .map((entry) => ({ [keyName]: entry[0], n: entry[1] }));

    return {
        visitors: { today: visitors.today.size, d7: visitors.d7.size, d30: visitors.d30.size },
        views: { today: viewsToday, d7: views7, d30: views30 },
        pages: top(pages, 'p', 8),
        videos: top(videos, 't', 10),
        plats: top(plats, 'p'),
        days: Array.from(days.entries()).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map((entry) => ({ d: entry[0], v: entry[1].v, u: entry[1].u.size }))
    };
}

function json(body, status) {
    return new Response(JSON.stringify(body), {
        status: status || 200,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
    });
}

function key(env) {
    return env.SUPABASE_SECRET_KEY || '';
}

async function supabase(env, path, method, body, prefer) {
    const headers = {
        apikey: key(env),
        Authorization: 'Bearer ' + key(env),
        'Content-Type': 'application/json'
    };
    if (prefer) { headers.Prefer = prefer; }
    const response = await fetch(SUPABASE + '/rest/v1/' + path, {
        method: method || 'GET',
        headers,
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    const text = await response.text();
    let parsed = null;
    try { parsed = text ? JSON.parse(text) : null; } catch (error) { parsed = null; }
    if (!response.ok) {
        throw new Error('supabase ' + response.status + ' ' + (parsed && (parsed.message || parsed.hint) ? (parsed.message || parsed.hint) : text.slice(0, 120)));
    }
    return parsed;
}

function text(value, max) {
    return typeof value === 'string' ? value.trim().slice(0, max || 400) : '';
}

/* The five writes that exist today. Each one names its own columns and checks every value. */
const WRITES = {
    'problem-status': async (env, body) => {
        const id = Number(body.id);
        const status = String(body.status || '');
        if (!Number.isInteger(id) || id <= 0) { return { error: 'id' }; }
        if (!['open', 'appealed', 'resolved'].includes(status)) { return { error: 'status' }; }
        await supabase(env, 'panel_problems?id=eq.' + id, 'PATCH', { status, updated_at: new Date().toISOString() }, 'return=minimal');
        return { ok: true, id, status };
    },
    'quiz-add': async (env, body) => {
        const q = text(body.q, 400);
        const options = Array.isArray(body.options) ? body.options.map((o) => text(o, 200)) : [];
        const answer = Number(body.answer);
        const sourceName = text(body.source_name, 200);
        const sourceUrl = text(body.source_url, 500);
        const note = text(body.note, 400);
        const day = text(body.day, 40);
        if (q.length < 4) { return { error: 'q' }; }
        if (options.length !== 3 || options.some((o) => o.length < 1)) { return { error: 'options' }; }
        if (![0, 1, 2].includes(answer)) { return { error: 'answer' }; }
        if (sourceName.length < 2) { return { error: 'source_name' }; }
        if (!/^https?:\/\//.test(sourceUrl)) { return { error: 'source_url' }; }
        const row = {
            q, options, answer,
            note: note || null,
            source_name: sourceName,
            source_url: sourceUrl,
            day: day || null,
            sort: Math.floor(Date.now() / 1000)
        };
        await supabase(env, 'site_quiz', 'POST', row, 'return=minimal');
        return { ok: true };
    },
    'quiz-delete': async (env, body) => {
        const id = Number(body.id);
        if (!Number.isInteger(id) || id <= 0) { return { error: 'id' }; }
        await supabase(env, 'site_quiz?id=eq.' + id, 'DELETE', undefined, 'return=minimal');
        return { ok: true, id };
    },
    'post-add': async (env, body) => {
        const kind = String(body.kind || '');
        const title = text(body.title, 300);
        const postBody = text(body.body, 4000);
        const url = text(body.url, 500);
        if (!['video', 'news', 'note'].includes(kind)) { return { error: 'kind' }; }
        if (title.length < 3) { return { error: 'title' }; }
        if (url && !/^https?:\/\//.test(url)) { return { error: 'url' }; }
        const row = {
            kind, title,
            body: postBody || null,
            url: url || null
        };
        /* Optional extras, so a row can look exactly like the rows already on the site:
         * links is the per-platform map the cards read (yt, tt1, tt2, fb, ig, x, x2, th). */
        if (body.links !== undefined && body.links !== null) {
            const allowed = ['yt', 'tt1', 'tt2', 'fb', 'ig', 'x', 'x2', 'th'];
            if (typeof body.links !== 'object' || Array.isArray(body.links)) { return { error: 'links' }; }
            const links = {};
            for (const key of Object.keys(body.links)) {
                if (!allowed.includes(key)) { return { error: 'links' }; }
                const value = text(body.links[key], 500);
                if (!/^https?:\/\//.test(value)) { return { error: 'links' }; }
                links[key] = value;
            }
            if (Object.keys(links).length) { row.links = links; }
        }
        if (body.published_at !== undefined && body.published_at !== null && body.published_at !== '') {
            const published = text(body.published_at, 40);
            if (isNaN(Date.parse(published))) { return { error: 'published_at' }; }
            row.published_at = published;
        }
        if (body.sort !== undefined && body.sort !== null && body.sort !== '') {
            const sort = Number(body.sort);
            if (!Number.isInteger(sort) || sort < 0) { return { error: 'sort' }; }
            row.sort = sort;
        }
        await supabase(env, 'site_posts', 'POST', row, 'return=minimal');
        try { await supabase(env, 'panel_log', 'POST', { title: 'صف جديد في الموقع', detail: ('النوع: ' + kind + ' · ' + title + (url ? ' · ' + url : '') + (row.published_at ? ' · النشر: ' + row.published_at : '')).slice(0, 1900) }, 'return=minimal'); } catch (logError) { }
        return { ok: true };
    },
    'post-update': async (env, body) => {
        const id = Number(body.id);
        if (!Number.isInteger(id) || id <= 0) { return { error: 'id' }; }
        const patch = {};
        if (body.title !== undefined) {
            const title = text(body.title, 300);
            if (title.length < 3) { return { error: 'title' }; }
            patch.title = title;
        }
        if (body.body !== undefined) { patch.body = text(body.body, 4000) || null; }
        if (body.url !== undefined) {
            const url = text(body.url, 500);
            if (url && !/^https?:\/\//.test(url)) { return { error: 'url' }; }
            patch.url = url || null;
        }
        if (body.links !== undefined) {
            const allowed = ['yt', 'tt1', 'tt2', 'fb', 'ig', 'x', 'x2', 'th'];
            if (typeof body.links !== 'object' || Array.isArray(body.links)) { return { error: 'links' }; }
            const links = {};
            for (const key of Object.keys(body.links)) {
                if (!allowed.includes(key)) { return { error: 'links' }; }
                const value = text(body.links[key], 500);
                if (!/^https?:\/\//.test(value)) { return { error: 'links' }; }
                links[key] = value;
            }
            patch.links = links;
        }
        if (body.published_at !== undefined) {
            const published = text(body.published_at, 40);
            if (published && isNaN(Date.parse(published))) { return { error: 'published_at' }; }
            patch.published_at = published || null;
        }
        if (body.sort !== undefined) {
            const sort = Number(body.sort);
            if (!Number.isInteger(sort) || sort < 0) { return { error: 'sort' }; }
            patch.sort = sort;
        }
        if (!Object.keys(patch).length) { return { error: 'nothing' }; }
        await supabase(env, 'site_posts?id=eq.' + id, 'PATCH', patch, 'return=minimal');
        try { await supabase(env, 'panel_log', 'POST', { title: 'تعديل صف في الموقع', detail: ('الصف: ' + id + ' · الحقول: ' + Object.keys(patch).join(', ')).slice(0, 1900) }, 'return=minimal'); } catch (logError) { }
        return { ok: true, id };
    },
    'log-add': async (env, body) => {
        const title = text(body.title, 300);
        const detail = text(body.detail, 2000);
        if (title.length < 3) { return { error: 'title' }; }
        await supabase(env, 'panel_log', 'POST', { title, detail: detail || null }, 'return=minimal');
        return { ok: true };
    }
};

function audit(env, request, action, reason) {
    const line = JSON.stringify({
        at: new Date().toISOString(),
        action,
        reason,
        method: request.method,
        path: new URL(request.url).pathname
    });
    if (env.OFFICE_AUDIT_LOG) {
        env.OFFICE_AUDIT_LOG.put('reject:' + Date.now() + ':' + Math.random().toString(36).slice(2), line).catch(() => {});
    }
}

export async function onRequest(context) {
    const { request, env, params } = context;
    const action = (params.action || '').toString().replace(/\/+$/, '');
    const method = request.method;

    if (!key(env)) {
        audit(env, request, action, 'no_service_key');
        return json({ error: 'not_configured' }, 500);
    }

    if (method === 'GET' || method === 'HEAD') {
        const read = READS[action];
        if (!read) {
            audit(env, request, action, 'unknown_read');
            return json({ error: 'not_allowed' }, 404);
        }
        try {
            const data = read.compute === 'stats' ? await computeStats(env) : await supabase(env, read.path, read.method || 'GET', read.body);
            return json({ ok: true, data: data === null ? [] : data });
        } catch (error) {
            audit(env, request, action, 'read_failed');
            return json({ error: 'read_failed', detail: String(error.message || error).slice(0, 200) }, 502);
        }
    }

    if (method === 'POST') {
        const write = WRITES[action];
        if (!write) {
            audit(env, request, action, 'unknown_write');
            return json({ error: 'not_allowed' }, 404);
        }
        let body = null;
        try { body = await request.json(); } catch (error) { body = null; }
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
            audit(env, request, action, 'bad_body');
            return json({ error: 'bad_body' }, 400);
        }
        const allowedKeys = {
            'problem-status': ['id', 'status'],
            'quiz-add': ['q', 'options', 'answer', 'note', 'source_name', 'source_url', 'day'],
            'quiz-delete': ['id'],
            'post-add': ['kind', 'title', 'body', 'url', 'links', 'published_at', 'sort'],
            'post-update': ['id', 'title', 'body', 'url', 'links', 'published_at', 'sort'],
        'log-add': ['title', 'detail']
        }[action];
        const extra = Object.keys(body).filter((k) => !allowedKeys.includes(k));
        if (extra.length) {
            audit(env, request, action, 'extra_fields');
            return json({ error: 'unexpected_field', field: extra[0] }, 400);
        }
        try {
            const result = await write(env, body);
            if (result && result.error) {
                audit(env, request, action, 'invalid_' + result.error);
                return json({ error: 'invalid', field: result.error }, 400);
            }
            return json(result);
        } catch (error) {
            audit(env, request, action, 'write_failed');
            return json({ error: 'write_failed', detail: String(error.message || error).slice(0, 200) }, 502);
        }
    }

    audit(env, request, action, 'method');
    return json({ error: 'method' }, 405);
}
