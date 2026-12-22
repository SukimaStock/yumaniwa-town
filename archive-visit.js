// Winter edition only. The old game and its save stay in this tab.
(() => {
  'use strict';
  const start = Date.parse('2026-12-24T00:00:00+09:00');
  const query = new URLSearchParams(location.search);
  const work = document.currentScript.dataset.work;
  const place = query.get('place') || query.get('dest') || query.get('destination');
  const places = ['station_plaza','tomogushi_alley_map','yumado_street_map','recreation_road_map',
    'leisure_center_map','onsen_slope_map','tourist_info_interior','shinpo_board','leisure_catalog','tomogushi_game_board'];
  if (!work && (!places.includes(place) || query.get('work') || query.get('spot'))) return;
  const desk = work === 'yumaniwa-tourist-desk';
  const target = work && !desk ? {work} : {place:desk ? 'tourist_info_interior' : place};
  let shown = false;
  function show(language) {
    if (shown || Date.now() < start) return;
    shown = true;
    const lang = query.get('lang') || language || window.SSE?.i18n?.language || navigator.language;
    const en = !/^j[ap]/i.test(lang || 'ja');
    const url = new URL('https://yumaniwa.town/');
    url.search = new URLSearchParams({...target,lang:en?'en':'ja',utm_source:'yumaniwa_archive',
      utm_medium:'referral',utm_campaign:'town_move',utm_content:work || place});
    const host = document.createElement('aside');
    host.id = 'winter-address';
    host.lang = en?'en':'ja';
    host.setAttribute('data-nosnippet','');
    host.style.cssText = 'all:initial;position:fixed;top:calc(env(safe-area-inset-top,0px) + 6px);left:50%;transform:translateX(-50%);z-index:2147483646;max-width:94vw;width:max-content';
    const root = host.attachShadow({mode:'open'});
    const title = en?'Yumaniwa Town has moved':'湯間庭町は引っ越しました';
    const note = en?'You can keep playing here. Your records and settings won’t transfer automatically.':
      'ここでも引き続き遊べます。記録や設定は新しい町へ自動で引き継がれません。';
    const go = work && !desk ? (en?'Open this work in the new town':'新しい町でこの作品を開く') :
      (en?'Visit the new town':'新しい町でここを開く');
    root.innerHTML = `<style>
      section{font:14px/1.6 system-ui,sans-serif;background:#fff4d8;color:#243e36;border:1px solid #925c30;border-radius:9px;box-shadow:0 2px 7px #0004;overflow:auto;max-height:80dvh}
      header{display:flex}button,a{font:inherit;font-weight:bold;color:inherit;background:none;border:0;padding:5px 10px;cursor:pointer;min-height:36px;touch-action:manipulation}
      button:first-child{flex:1}button+button{border-left:1px solid #cfbea0;width:38px}
      div{padding:0 14px 12px;max-width:270px}a{display:block;background:#235545;color:#fff;border-radius:5px;text-align:center;min-height:24px;margin-top:8px}
      </style><section><header><button aria-expanded="false">${title} ▾</button><button aria-label="${en?'Close':'閉じる'}">×</button></header>
      <div hidden>${note}<a target="_blank" rel="noopener noreferrer">${go} ↗</a></div></section>`;
    const [toggle,close] = root.querySelectorAll('button');
    const link = root.querySelector('a'), detail = root.querySelector('div');
    link.href = url.href;
    const controller = new AbortController();
    function hide() { controller.abort(); host.remove(); }
    close.onclick = hide;
    toggle.onclick = () => {
      detail.hidden = !detail.hidden;
      toggle.setAttribute('aria-expanded', String(!detail.hidden));
      toggle.textContent = title + (detail.hidden?' ▾':' ▴');
    };
    for (const type of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','keydown','keyup']) {
      host.addEventListener(type,e=>{ e.stopPropagation(); if(e.key==='Escape') hide(); });
    }
    // The first game gesture passes through normally. Do not reappear on retries.
    for (const type of ['pointerdown','keydown']) {
      window.addEventListener(type,e=>{
        if (e.target !== host && e.key !== 'Tab' && !e.isComposing) hide();
      },{capture:true,signal:controller.signal});
    }
    document.body.append(host);
  }
  if (!work) {
    if (window.YUMANIWA_ARRIVAL_READY) show();
    else window.addEventListener('yumaniwa:arrival-ready',()=>show(),{once:true});
  } else if (['yakitori-wars','junkissa-dive','rojiura-masala','midnight-cola'].includes(work)) {
    window.addEventListener('winter:result',e=>show(e.detail));
  } else if (work==='by-the-way' || work==='pumpoko') {
    const ending = work==='by-the-way';
    const el = document.getElementById(ending?'act':'title');
    const update = () => {
      if (ending ? ['loss','still'].includes(el.dataset.mode) : !el.hidden) show();
      if (shown) observer.disconnect();
    };
    const observer = new MutationObserver(update);
    observer.observe(el,{attributes:true,attributeFilter:[ending?'data-mode':'hidden']});
    update();
  } else show();
})();
