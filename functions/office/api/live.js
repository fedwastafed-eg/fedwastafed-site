/* GET /office/api/live -> the running log (behind the owner gate); POST adds one line with the agent token. */
const KEY = 'log';
const KEEP = 500;

function json(body, status) {
    return new Response(JSON.stringify(body), {
        status: status || 200,
        headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
            'access-control-allow-origin': '*',
            'access-control-allow-headers': 'content-type, x-live-token',
            'access-control-allow-methods': 'GET, POST, OPTIONS'
        }
    });
}

async function readLog(env) {
    const raw = await env.OFFICE_LIVE.get(KEY);
    if (!raw) { return { updatedAt: '', events: [] }; }
    try {
        const parsed = JSON.parse(raw);
        return { updatedAt: parsed.updatedAt || '', events: Array.isArray(parsed.events) ? parsed.events : [] };
    } catch (error) {
        return { updatedAt: '', events: [] };
    }
}

export async function onRequestGet({ env }) {
    const log = await readLog(env);
    return json({ updatedAt: log.updatedAt, count: log.events.length, events: log.events.slice(0, 50) });
}

export async function onRequestPost({ request, env }) {
    const token = request.headers.get('x-live-token') || '';
    if (!env.LIVE_TOKEN || token !== env.LIVE_TOKEN) {
        return json({ error: 'unauthorized' }, 401);
    }
    let body;
    try {
        body = await request.json();
    } catch (error) {
        return json({ error: 'bad json' }, 400);
    }
    const events = Array.isArray(body) ? body : [body];
    const log = await readLog(env);
    const now = new Date().toISOString();
    const added = [];
    for (const event of events) {
        if (!event || !event.text) { continue; }
        added.push({
            time: event.time || now,
            type: ['طلب', 'أمر', 'تنفيذ', 'مشكلة', 'قرار'].includes(event.type) ? event.type : 'تنفيذ',
            who: event.who || 'إنستنكت',
            text: String(event.text).slice(0, 600)
        });
    }
    if (!added.length) { return json({ error: 'nothing to add' }, 400); }
    const merged = added.concat(log.events).slice(0, KEEP);
    await env.OFFICE_LIVE.put(KEY, JSON.stringify({ updatedAt: now, events: merged }));
    return json({ added: added.length, count: merged.length, updatedAt: now });
}

export async function onRequestOptions() {
    return json({}, 204);
}
