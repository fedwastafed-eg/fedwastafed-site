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
    siteStats: { path: 'rpc/get_stats', method: 'POST', body: {} }
};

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
        await supabase(env, 'site_posts', 'POST', {
            kind, title,
            body: postBody || null,
            url: url || null
        }, 'return=minimal');
        return { ok: true };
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
            const data = await supabase(env, read.path, read.method || 'GET', read.body);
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
            'post-add': ['kind', 'title', 'body', 'url'],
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
