(function () {
    var mode = null;
    try {
        var forced = new URLSearchParams(location.search).get('theme');
        if (forced === 'dark' || forced === 'light') { mode = forced; }
    } catch (e) {}
    try { if (!mode) { mode = localStorage.getItem('office-theme'); } } catch (e) {}
    if (mode !== 'dark' && mode !== 'light') {
        var night = false;
        try {
            var hour = new Date().getHours();
            night = hour >= 19 || hour < 6;
            var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            mode = (prefersDark || night) ? 'dark' : 'light';
        } catch (e) { mode = 'light'; }
    }
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.style.colorScheme = mode;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) { meta.setAttribute('content', mode === 'dark' ? '#1a1514' : '#f4efec'); }
})();
