/* POST /api/event -> append one office event to KV. Body: {title, detail, kind, at, agent}.
 * Auth: header x-office-key. The key lives in KV ("office_key"); the first POST sets it if empty.
 * Returns 200 fast; nothing private is exposed by the write path. */
const KEY_NAME = 'office_key';
const EVENTS = 'events';
const KEEP = 100;
const KINDS = ['نشر', 'بناء', 'قرار', 'ملف', 'مشكلة', 'تنفيذ'];

function json(body, status) {
    return new Response(JSON.stringify(body), {
        status: status || 200,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
    });
}

async function keyOk(env, given) {
    if (!given) { return false; }
    const stored = await env.OFFICE_LIVE.get(KEY_NAME);
    if (!stored) {
        await env.OFFICE_LIVE.put(KEY_NAME, given);
        return true;
    }
    return stored === given;
}

async function readEvents(env) {
    const raw = await env.OFFICE_LIVE.get(EVENTS);
    if (!raw) { return []; }
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) { return []; }
}

export async function onRequestPost({ request, env }) {
    if (!env || !env.OFFICE_LIVE) { return json({ error: 'no kv binding' }, 500); }
    const given = request.headers.get('x-office-key') || '';
    if (!(await keyOk(env, given))) { return json({ error: 'unauthorized' }, 401); }

    let body;
    try { body = await request.json(); } catch (error) { return json({ error: 'bad json' }, 400); }
    const title = String(body.title || '').slice(0, 200);
    if (!title) { return json({ error: 'title required' }, 400); }

    const event = {
        at: body.at || new Date().toISOString(),
        kind: KINDS.includes(body.kind) ? body.kind : 'تنفيذ',
        agent: String(body.agent || 'إنستنكت').slice(0, 60),
        title: title,
        detail: String(body.detail || '').slice(0, 600)
    };
    const events = (await readEvents(env)).concat([event]).slice(-KEEP);
    await env.OFFICE_LIVE.put(EVENTS, JSON.stringify(events));
    return json({ ok: true, count: events.length, at: event.at });
}

export async function onRequestOptions() {
    return new Response(null, {
        status: 204,
        headers: {
            'access-control-allow-origin': '*',
            'access-control-allow-headers': 'content-type, x-office-key',
            'access-control-allow-methods': 'POST, OPTIONS'
        }
    });
}
