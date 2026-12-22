(function () {
    'use strict';
    // December 24, midnight in Japan. Do not interrupt an ongoing visit.
    if (Date.now() < Date.parse('2026-12-24T00:00:00+09:00')) return;
    const notice = document.getElementById('ym-notice');
    if (notice) {
        notice.hidden = false;
        const town = document.querySelector('.actions .town');
        if (town) town.textContent = document.documentElement.lang === 'ja' ? '引っ越し前の町へ' : 'Explore the old town';
        return;
    }
    const ticket = document.getElementById('ym-ticket');
    const query = new URLSearchParams(location.search);
    if (!ticket || !ticket.showModal || location.hash ||
        ['work','spot','place','dest','destination','open'].some(key => query.has(key))) return;

    // Visitors who chose the old town on a work page have already seen the notice.
    const root = new URL('./', location.href).href;
    if (['w/', 'en/w/'].some(path => document.referrer.startsWith(root + path))) return;

    ticket.querySelector('.stay').addEventListener('click', () => ticket.close());
    ticket.addEventListener('keydown', event => event.stopPropagation());
    function onArrival() {
        const layer = document.getElementById('town-loading-layer');
        function show() {
            if (window.currentScene !== 'station_plaza' || !window.bgLoaded) return;
            ticket.showModal();
        }
        if (!layer || !layer.classList.contains('visible')) return show();
        const observer = new MutationObserver(() => {
            if (!layer.classList.contains('visible')) {
                observer.disconnect();
                show();
            }
        });
        observer.observe(layer, {attributes:true, attributeFilter:['class']});
    }
    if (window.YUMANIWA_ARRIVAL_READY) onArrival();
    else window.addEventListener('yumaniwa:arrival-ready', onArrival, {once:true});
})();
