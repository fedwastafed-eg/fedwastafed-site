/* GET /office/api/state -> the office state the pages poll every 5 seconds.
 * Behind the owner gate: this lives under /office, so _middleware.js already checked the session.
 * Order of truth: KV key "state" (written by agents with x-live-token), then the committed file
 * /office/data/state.json, served straight from the assets binding so the gate is not hit again.
 * If neither exists, it says so plainly instead of inventing a state. */
const KV_KEY = 'state';
const FILE_PATH = '/office/data/state.json';

function json(body, status) {
 return new Response(JSON.stringify(body), {
 status: status || 200,
 headers: {
 'content-type': 'application/json; charset=utf-8',
 'cache-control': 'no-store',
 'x-robots-tag': 'noindex'
 }
 });
}

function clean(data, sourceLabel) {
 if (!data || typeof data !== 'object') { return null; }
 return {
 updated_at: data.updated_at || data.updatedAt || '',
 source_label: data.source_label || sourceLabel,
 tasks: Array.isArray(data.tasks) ? data.tasks : [],
 agents: Array.isArray(data.agents) ? data.agents : [],
 tools: Array.isArray(data.tools) ? data.tools : [],
 numbers: Array.isArray(data.numbers) ? data.numbers : [],
 work: data.work && typeof data.work === 'object' ? data.work : null,
 note: data.note || ''
 };
}

async function fromKv(env) {
 if (!env || !env.OFFICE_LIVE) { return null; }
 try {
 const raw = await env.OFFICE_LIVE.get(KV_KEY);
 if (!raw) { return null; }
 return clean(JSON.parse(raw), 'من الـKV');
 } catch (error) {
 return null;
 }
}

/* The committed file is read through the assets binding: fetching it over the site's own URL would
 * bounce off the owner gate and come back as the login page. */
async function fromFile(context) {
 const { request, env } = context;
 try {
 const url = new URL(FILE_PATH, request.url);
 const response = env && env.ASSETS
 ? await env.ASSETS.fetch(new Request(url.toString(), { cf: { cacheTtl: 0 } }))
 : await fetch(url.toString(), { cf: { cacheTtl: 0 } });
 if (!response.ok) { return null; }
 return clean(await response.json(), 'من ملف الحالة');
 } catch (error) {
 return null;
 }
}

async function eventsOf(env) {
 if (!env || !env.OFFICE_LIVE) { return []; }
 try {
 const raw = await env.OFFICE_LIVE.get('events');
 if (!raw) { return []; }
 const parsed = JSON.parse(raw);
 return Array.isArray(parsed) ? parsed.slice(-100).reverse() : [];
 } catch (error) { return []; }
}

export async function onRequestGet(context) {
 const { request, env } = context;
 const events = await eventsOf(env);
 const kv = await fromKv(env);
 if (kv && kv.updated_at) { kv.events = events; return json(kv); }
 const file = await fromFile(context);
 if (file && file.updated_at) { file.events = events; return json(file); }
 return json({
 updated_at: '',
 source_label: 'مفيش مصدر',
 tasks: [], agents: [], tools: [], numbers: [], work: null, events: events,
 note: 'مفيش حالة مسجّلة من مصدر حقيقي لسه.'
 });
}

async function write(context) {
 const { request, env } = context;
 const token = request.headers.get('x-live-token') || '';
 if (!env || !env.LIVE_TOKEN || token !== env.LIVE_TOKEN) { return json({ error: 'unauthorized' }, 401); }
 if (!env.OFFICE_LIVE) { return json({ error: 'no kv binding' }, 500); }
 let body;
 try { body = await request.json(); } catch (error) { return json({ error: 'bad json' }, 400); }
 const payload = clean(body, 'من الـKV');
 if (!payload) { return json({ error: 'bad state' }, 400); }
 payload.updated_at = new Date().toISOString();
 await env.OFFICE_LIVE.put(KV_KEY, JSON.stringify(payload));
 return json({ ok: true, updated_at: payload.updated_at });
}

export async function onRequestPut(context) { return write(context); }
export async function onRequestPost(context) { return write(context); }
