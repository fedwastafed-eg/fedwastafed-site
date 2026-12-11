/* The owner gate for /office on the brand site.
 * Nothing under /office is served without a valid session: pages, scripts (the data lives in them),
 * the live log JSON and the API. The key itself is stored only as a PBKDF2 hash in KV.
 */
const PREFIX = '/office';
const PUBLIC = new Set([PREFIX + '/gate', PREFIX + '/gate.css', PREFIX + '/reset']);
const COOKIE = 'office_session';
const SESSION_DAYS = 30;
const ITERATIONS = 100000;

function json(body, status, extra) {
    const headers = Object.assign({
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store'
    }, extra || {});
    return new Response(JSON.stringify(body), { status: status || 200, headers });
}

function enc(value) { return new TextEncoder().encode(value); }
function b64(bytes) { return btoa(String.fromCharCode(...new Uint8Array(bytes))); }
function unb64(text) { return Uint8Array.from(atob(text), (c) => c.charCodeAt(0)); }

async function hashKey(key, saltB64) {
    const salt = unb64(saltB64);
    const base = await crypto.subtle.importKey('raw', enc(key), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' }, base, 256);
    return b64(bits);
}

async function sessionValue(env, storedHash) {
    const base = await crypto.subtle.importKey('raw', enc(env.SESSION_SECRET || 'missing-secret'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', base, enc(storedHash));
    return b64(sig);
}

function readCookie(request, name) {
    const raw = request.headers.get('cookie') || '';
    for (const part of raw.split(';')) {
        const [key, ...rest] = part.trim().split('=');
        if (key === name) { return rest.join('='); }
    }
    return '';
}

function sessionCookie(value, maxAge) {
    return `${COOKIE}=${value}; Path=/office; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

async function ownerRecord(env) {
    const raw = await env.OFFICE_GATE.get('owner');
    if (!raw) { return null; }
    try { return JSON.parse(raw); } catch (error) { return null; }
}

function page(title, body, extraHead) {
    const html = `<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title>${title}</title>
<link rel="stylesheet" href="${PREFIX}/gate.css">
${extraHead || ''}
</head><body><main class="gate"><h1>${title}</h1>${body}</main></body></html>`;
    return new Response(html, {
        headers: {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'no-store',
            'x-robots-tag': 'noindex, nofollow, noarchive'
        }
    });
}

function gateCss() {
    const css = `:root{color-scheme:light dark;--bg:#f4efec;--card:#fff;--ink:#241d1b;--ink2:rgba(36,29,27,.66);--line:rgba(36,29,27,.14);--brand:#b3202b}
@media (prefers-color-scheme:dark){:root{--bg:#1a1514;--card:#241d1b;--ink:#f1e9e4;--ink2:rgba(241,233,228,.72);--line:rgba(241,233,228,.16)}}
*{box-sizing:border-box}html,body{margin:0;min-height:100%}
body{background:var(--bg);color:var(--ink);font-family:"SF Arabic","Geeza Pro","Segoe UI",Tahoma,Arial,sans-serif;font-size:15px;line-height:1.8}
.gate{max-width:420px;margin:0 auto;padding:48px 20px}
.gate h1{margin:0 0 6px;font-size:22px;line-height:1.35}
.gate p{margin:0 0 14px;color:var(--ink2);font-size:13.5px}
.gate form{display:flex;flex-direction:column;gap:10px;margin-top:18px}
.gate input{width:100%;padding:13px 14px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);font:inherit;font-size:16px;letter-spacing:.02em}
.gate input:focus{outline:2px solid var(--brand);outline-offset:1px}
.gate button{padding:13px 16px;border:0;border-radius:14px;background:var(--brand);color:#fff;font:inherit;font-weight:700;cursor:pointer}
.gate .err{margin:0;padding:10px 12px;border-radius:12px;background:rgba(179,32,43,.12);color:var(--brand);font-size:13px}
.gate .note{margin-top:18px;font-size:12px;color:var(--ink2)}`;
    return new Response(css, {
        headers: { 'content-type': 'text/css; charset=utf-8', 'cache-control': 'no-store' }
    });
}

async function gatePage(request, env, options) {
    const mode = options.mode;
    const error = options.error ? `<p class="err">${options.error}</p>` : '';
    const next = options.next || PREFIX + '/';
    if (mode === 'setup') {
        return page('اختار مفتاح المكتب',
            `<p>أول مرة تدخل. اختار مفتاح تعرفه إنت بس: ٦ أرقام، أو كلمة من ٤ حروف أو أكتر. المفتاح بيتخزن مشفّر، ومحدش يقدر يقراه بعد كده.</p>${error}
             <form method="post" action="${PREFIX}/gate">
               <input type="hidden" name="mode" value="setup">
               <input type="hidden" name="next" value="${next}">
               <input name="key" type="password" inputmode="text" autocomplete="new-password" placeholder="المفتاح الجديد" required autofocus>
               <input name="again" type="password" autocomplete="new-password" placeholder="اكتبه تاني" required>
               <button type="submit">ثبّت المفتاح وادخل</button>
             </form>
             <p class="note">لو نسيت المفتاح، لينك التصفير من إنستنكت هو اللي يرجّعك.</p>`);
    }
    return page('المكتب مقفول',
        `<p>اكتب مفتاح المكتب عشان تدخل.</p>${error}
         <form method="post" action="${PREFIX}/gate">
           <input type="hidden" name="mode" value="login">
           <input type="hidden" name="next" value="${next}">
           <input name="key" type="password" autocomplete="current-password" placeholder="مفتاح المكتب" required autofocus>
           <button type="submit">ادخل</button>
         </form>
         <p class="note">المكتب ده لصاحبه بس.</p>`);
}

function validKey(key) {
    const value = (key || '').trim();
    if (/^\d{6}$/.test(value)) { return true; }
    return /^[\p{L}\p{N}_-]{4,64}$/u.test(value);
}

export async function onRequest(context) {
    const { request, env, next } = context;
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path !== PREFIX && !path.startsWith(PREFIX + '/')) { return next(); }

    if (!env.OFFICE_GATE) {
        return json({ error: 'gate_not_configured' }, 500);
    }

    if (path === PREFIX + '/gate.css') { return gateCss(); }

    const record = await ownerRecord(env);

    if (path === PREFIX + '/reset') {
        const token = url.searchParams.get('token') || '';
        if (!env.RESET_TOKEN || token !== env.RESET_TOKEN) {
            return page('اللينك مش صالح', '<p>لينك التصفير ده مش صالح. اطلب واحد جديد من إنستنكت.</p>');
        }
        await env.OFFICE_GATE.delete('owner');
        return new Response(null, {
            status: 302,
            headers: { location: PREFIX + '/gate?reset=1', 'set-cookie': sessionCookie('', 0) }
        });
    }

    if (path === PREFIX + '/gate') {
        if (request.method === 'GET') {
            if (record) {
                const session = readCookie(request, COOKIE);
                if (session && session === await sessionValue(env, record.hash)) {
                    return new Response(null, { status: 302, headers: { location: PREFIX + '/' } });
                }
                return gatePage(request, env, { mode: 'login', next: url.searchParams.get('next') || PREFIX + '/' });
            }
            return gatePage(request, env, { mode: 'setup', next: url.searchParams.get('next') || PREFIX + '/' });
        }
        if (request.method === 'POST') {
            const form = await request.formData();
            const mode = String(form.get('mode') || 'login');
            const key = String(form.get('key') || '');
            const again = String(form.get('again') || '');
            const nextPath = String(form.get('next') || PREFIX + '/');
            const target = nextPath.startsWith(PREFIX) ? nextPath : PREFIX + '/';

            if (mode === 'setup') {
                if (record) { return gatePage(request, env, { mode: 'login', next: target, error: 'المفتاح متثبت بالفعل.' }); }
                if (!validKey(key)) { return gatePage(request, env, { mode: 'setup', next: target, error: 'المفتاح لازم ٦ أرقام، أو كلمة ٤ حروف أو أكتر.' }); }
                if (key.trim() !== again.trim()) { return gatePage(request, env, { mode: 'setup', next: target, error: 'المفتاحين مش زي بعض.' }); }
                const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
                const hash = await hashKey(key.trim(), salt);
                await env.OFFICE_GATE.put('owner', JSON.stringify({ salt, hash, createdAt: new Date().toISOString() }));
                const session = await sessionValue(env, hash);
                return new Response(null, {
                    status: 302,
                    headers: { location: target, 'set-cookie': sessionCookie(session, SESSION_DAYS * 86400) }
                });
            }

            if (!record) { return gatePage(request, env, { mode: 'setup', next: target }); }
            const hash = await hashKey(key.trim(), record.salt);
            if (hash !== record.hash) {
                return gatePage(request, env, { mode: 'login', next: target, error: 'المفتاح غلط.' });
            }
            const session = await sessionValue(env, record.hash);
            return new Response(null, {
                status: 302,
                headers: { location: target, 'set-cookie': sessionCookie(session, SESSION_DAYS * 86400) }
            });
        }
        return json({ error: 'method' }, 405);
    }

    /* The live-log API accepts the owner's session or the agent token, so events can be posted from outside. */
    if (path === PREFIX + '/api/live' && request.method === 'POST') {
        const token = request.headers.get('x-live-token') || '';
        if (env.LIVE_TOKEN && token === env.LIVE_TOKEN) { return next(); }
    }

    if (!record) {
        return new Response(null, { status: 302, headers: { location: PREFIX + '/gate?next=' + encodeURIComponent(path) } });
    }

    const session = readCookie(request, COOKIE);
    if (session && session === await sessionValue(env, record.hash)) { return next(); }

    if (path.startsWith(PREFIX + '/api/')) {
        return json({ error: 'locked' }, 401);
    }
    return new Response(null, { status: 302, headers: { location: PREFIX + '/gate?next=' + encodeURIComponent(path) } });
}
