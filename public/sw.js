// Only document navigations need a fallback. No account pages, API responses, or session data are stored.
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate" || event.request.method !== "GET")
    return;
  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(offlinePage, {
          status: 503,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
          },
        }),
    ),
  );
});

const offlinePage = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>You’re offline | Playground</title>
<style>
  :root{color-scheme:light dark}body{margin:0;background:light-dark(#fffcf7,#251d19);color:light-dark(#352219,#fff1e6);font:1rem/1.55 system-ui}
  main{max-width:32rem;margin:15vh auto;padding:1.5rem}h1{font-size:2rem}a{display:inline-block;background:#f37c42;color:#352219;padding:.7rem 1.15rem;border-radius:2rem;font-weight:bold}
</style></head><body><main><p>Playground</p><h1>You’re offline</h1>
<p>Reconnect to load this page and see the latest updates.</p><a href="">Try again</a></main></body></html>`;
