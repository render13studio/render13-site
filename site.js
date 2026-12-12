(function(){
  const D = window.R13_DATA;
  const $ = s => document.querySelector(s);
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VERT = new Set(['mustang']);

  /* ---------- lightbox ---------- */
  let playlist = [], cur = 0;
  const lb = $('#lb'), stage = $('#lbStage'), cap = $('#lbCap');
  function openLB(list, i){
    playlist = list; cur = (i + list.length) % list.length;
    const p = playlist[cur];
    stage.className = 'lb-stage' + (p.vert ? ' vert' : '');
    if (p.yt) {
      stage.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${p.yt}?autoplay=1&rel=0&modestbranding=1&vq=hd1080" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen title="${p.t}"></iframe>`;
    } else {
      stage.innerHTML = `<video src="${p.id}.mp4" poster="${p.id}.jpg" controls autoplay playsinline></video>`;
    }
    cap.innerHTML = `<b>${p.t}</b>&nbsp;&nbsp;${p.c || ''}`;
    lb.classList.add('open'); document.body.style.overflow = 'hidden';
  }
  function closeLB(){ lb.classList.remove('open'); stage.innerHTML = ''; document.body.style.overflow = ''; }
  if (lb) {
    lb.querySelector('.x').onclick = closeLB;
    lb.querySelector('.prev').onclick = () => openLB(playlist, cur - 1);
    lb.querySelector('.next').onclick = () => openLB(playlist, cur + 1);
    lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
    addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLB();
      if (e.key === 'ArrowRight') openLB(playlist, cur + 1);
      if (e.key === 'ArrowLeft') openLB(playlist, cur - 1);
    });
  }
  const asItem = p => ({...p, vert: VERT.has(p.id)});

  /* ---------- tiles ---------- */
  function tile(p, list, idx){
    const el = document.createElement('div');
    el.className = 'tile ' + (p.s || 'w4 h2') + (p.mob ? ' ' + p.mob : '') + (VERT.has(p.id) ? ' vert' : '');
    if (p.f) el.dataset.f = p.f;
    el.tabIndex = 0; el.setAttribute('role','button'); el.setAttribute('aria-label', 'Play ' + p.t);
    el.innerHTML = `<img src="${p.id}.jpg" alt="" loading="lazy">
      <video muted loop playsinline preload="none" data-src="${p.id}-loop.mp4"></video>
      <span class="vfc"><i></i><i></i><i></i><i></i></span>
      <div class="meta"><h3>${p.t}</h3><div class="cat">${p.c}</div></div>`;
    const go = () => openLB(list, idx);
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    return el;
  }
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target.querySelector('video'); if (!v) return;
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().then(() => e.target.classList.add('playing')).catch(()=>{}); }
    else v.pause();
  }), {threshold:.3});
  function fillGrid(el, items){
    const list = items.map(asItem);
    items.forEach((p, i) => { const t = tile(p, list, i); el.appendChild(t); vio.observe(t); });
  }

  /* ---------- cursor + parallax ---------- */
  let mx = 0, my = 0, cx = 0, cy = 0, tx = 0, ty = 0;
  const cursor = $('#cursor');
  if (fine && cursor) {
    addEventListener('pointermove', e => {
      cx = e.clientX; cy = e.clientY; mx = cx / innerWidth - .5; my = cy / innerHeight - .5;
      cursor.classList.add('on');
      cursor.style.transform = `translate(${cx}px,${cy}px)`;
    }, {passive:true});
    document.addEventListener('pointerover', e => {
      cursor.classList.toggle('big', !!e.target.closest('.tile,.ytile,.shot,.facade,.caplist li'));
    });
  }
  const pars = [...document.querySelectorAll('.par')];
  const media = () => document.querySelectorAll('.tile img, .tile video');
  function frame(){
    tx += (mx - tx) * .06; ty += (my - ty) * .06;
    const vh = innerHeight;
    pars.forEach(el => {
      const d = +el.dataset.depth || 0, s = +el.dataset.scroll || 0;
      const r = el.parentElement.getBoundingClientRect();
      const off = (r.top + r.height / 2 - vh / 2) * s;
      el.style.transform = `translate3d(${tx * d * 70}px, ${ty * d * 50 + off}px, 0)`;
    });
    if (!still) media().forEach(m => {
      const r = m.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const k = ((r.top + r.height / 2) - vh / 2) / vh;
      m.style.transform = `translate3d(0, ${k * -24}px, 0)`;
    });
    requestAnimationFrame(frame);
  }
  if (!still) requestAnimationFrame(frame);

  /* ---------- nav ---------- */
  const nav = $('#nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, {passive:true}); onScroll();
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- home ---------- */
  function initHome(){
    const byId = Object.fromEntries(D.featured.map(p => [p.id, p]));
    const featList = D.featured.map(asItem);

    // hero: widescreen frame, crossfading hero shots, running timecode
    const SLIDE = 6000, ids = D.showcase, screen = $('#screen'), bars = $('#bars');
    const shots = ids.map(id => {
      const el = document.createElement('div'); el.className = 'shot' + (VERT.has(id) ? ' vert' : '');
      el.innerHTML = `<img src="${id}.jpg" alt=""><video muted loop playsinline preload="none" data-src="${id}-loop.mp4"></video>`;
      el.onclick = () => openLB(featList, D.featured.findIndex(p => p.id === id));
      el.style.cursor = 'pointer';
      screen.insertBefore(el, screen.firstChild);
      const b = document.createElement('i'); bars.appendChild(b);
      return el;
    });
    [...bars.children].forEach((b, i) => b.onclick = () => { show(i); start(); });
    $('#scTot').textContent = String(ids.length).padStart(2, '0');
    bars.style.setProperty('--dur', SLIDE + 'ms');
    let si = 0, timer;
    function show(n){
      si = (n + ids.length) % ids.length;
      shots.forEach((s, i) => {
        const v = s.querySelector('video');
        if (i === si) {
          if (!v.src) v.src = v.dataset.src;
          v.currentTime = 0; v.play().catch(()=>{});
          s.classList.add('on');
        } else {
          s.classList.remove('on');
          if (i === (si + 1) % ids.length && !v.src) { v.preload = 'auto'; v.src = v.dataset.src; }
          setTimeout(() => { if (!s.classList.contains('on')) v.pause(); }, 1500);
        }
      });
      const p = byId[ids[si]];
      $('#scT').textContent = p.t; $('#scK').textContent = p.c;
      $('#scN').textContent = String(si + 1).padStart(2, '0');
      [...bars.children].forEach((b, i) => b.className = i < si ? 'done' : '');
      void bars.offsetWidth; bars.children[si].className = 'run';
    }
    const start = () => { clearInterval(timer); timer = setInterval(() => show(si + 1), SLIDE); };
    show(0); start();
    requestAnimationFrame(() => setTimeout(() => screen.classList.add('opened'), 60));
    const tc = $('#tc'), t0 = performance.now();
    (function tick(){
      const f = Math.floor((performance.now() - t0) / (1000 / 24));
      const pad = n => String(n).padStart(2, '0');
      tc.textContent = `${pad(Math.floor(f / 86400) % 24)}:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
      requestAnimationFrame(tick);
    })();

    fillGrid($('#grid'), D.featured);
    fillGrid($('#bdGrid'), D.breakdowns);

    // capabilities: clip follows the cursor
    const peek = $('#peek'), pv = peek && peek.querySelector('video');
    if (fine && peek) {
      document.querySelectorAll('#caplist li').forEach(li => {
        li.addEventListener('mouseenter', () => {
          if (!pv.src.endsWith(li.dataset.v)) { pv.src = li.dataset.v; }
          pv.play().catch(()=>{}); peek.classList.add('on');
        });
        li.addEventListener('mouseleave', () => { peek.classList.remove('on'); pv.pause(); });
      });
      let px = 0, py = 0;
      (function follow(){
        px += (cx + 220 - px) * .15; py += (cy - py) * .15;
        peek.style.left = px + 'px'; peek.style.top = py + 'px';
        requestAnimationFrame(follow);
      })();
    }

    // showreel
    $('#reelFacade').addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${D.showreel}?autoplay=1&rel=0&modestbranding=1`;
      f.title = 'Render 13 showreel';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      const fr = $('#reelFrame'); fr.innerHTML = ''; fr.appendChild(f);
    });
  }

  /* ---------- work page ---------- */
  function initWork(){
    fillGrid($('#grid'), D.featured.map(p => ({...p, f: p.f || guessF(p)})));
    fillGrid($('#bdGrid'), D.breakdowns);
    const lib = $('#lib');
    const libList = D.library.map(p => ({...p, id: 'yt-' + p.yt}));
    D.library.forEach((p, i) => {
      const el = document.createElement('div');
      el.className = 'ytile'; el.dataset.f = p.f || ''; el.tabIndex = 0; el.setAttribute('role','button');
      el.innerHTML = `<img src="https://i.ytimg.com/vi/${p.yt}/hqdefault.jpg" alt="" loading="lazy">
        <div class="meta"><div class="cat">${p.c || ''}</div><h3>${p.t}</h3></div>`;
      el.onclick = () => openLB(libList, i);
      el.onkeydown = e => { if (e.key === 'Enter') openLB(libList, i); };
      lib.appendChild(el);
    });
    if (!D.library.length) $('#libWrap').classList.add('hide');
    $('#filters').addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b));
      const f = b.dataset.f;
      document.querySelectorAll('#grid .tile, #lib .ytile').forEach(t =>
        t.classList.toggle('hide', f !== 'all' && !(t.dataset.f || '').split(' ').includes(f)));
    });
  }
  function guessF(p){
    const c = (p.c || '').toLowerCase();
    if (c.includes('auto')) return 'auto';
    if (c.includes('vfx') || c.includes('simulation')) return c.includes('character') ? 'char vfx' : 'vfx';
    if (c.includes('trailer')) return 'char story';
    return 'char';
  }

  window.R13 = {initHome, initWork};
})();
