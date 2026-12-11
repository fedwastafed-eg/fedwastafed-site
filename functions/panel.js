/* /panel is gone: the panel was removed from the site. This route answers 404 so nothing stale is served. */
export function onRequest() {
    return new Response('Not found', {
        status: 404,
        headers: {
            'content-type': 'text/plain; charset=utf-8',
            'cache-control': 'no-store',
            'x-robots-tag': 'noindex'
        }
    });
}
