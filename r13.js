(function(){
  const D = window.R13_DATA;
  const $ = s => document.querySelector(s);
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VERT = new Set(['mustang']);
  const pad = (n, l = 2) => String(n).padStart(l, '0');

  /* ---------- lightbox ---------- */
  let list = [], cur = 0;
  const lb = $('#lb'), stage = $('#lbStage'), cap = $('#lbCap');
  function openLB(items, i){
    list = items; cur = (i + items.length) % items.length;
    const p = list[cur], file = p.full || p.id;
    stage.className = 'lb-stage' + (VERT.has(file) ? ' vert' : '');
    stage.innerHTML = p.yt
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${p.yt}?autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen title="${p.t}"></iframe>`
      : `<video src="${file}.mp4" poster="${p.id}.jpg" controls autoplay playsinline></video>`;
    cap.innerHTML = `<b>${p.t}</b>&nbsp;&nbsp;${p.c || ''}`;
    lb.classList.add('open'); document.body.style.overflow = 'hidden';
  }
  function closeLB(){ lb.classList.remove('open'); stage.innerHTML = ''; document.body.style.overflow = ''; }
  lb.querySelector('.x').onclick = closeLB;
  lb.querySelector('.prev').onclick = () => openLB(list, cur - 1);
  lb.querySelector('.next').onclick = () => openLB(list, cur + 1);
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowRight') openLB(list, cur + 1);
    if (e.key === 'ArrowLeft') openLB(list, cur - 1);
  });

  /* ---------- tiles that render in ---------- */
  function spiral(cols, rows){
    const cx = (cols - 1) / 2, cy = (rows - 1) / 2, out = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++)
      out.push({i: y * cols + x, d: Math.max(Math.abs(x - cx), Math.abs(y - cy)) + Math.atan2(y - cy, x - cx) / 7});
    return out.sort((a, b) => a.d - b.d).map(o => o.i);
  }
  function renderIn(tile){
    const b = tile.querySelector('.buckets'); if (!b || b.dataset.go) return;
    b.dataset.go = 1;
    const cells = [...b.children], order = spiral(+b.dataset.c, +b.dataset.r);
    let k = 0;
    const step = () => {
      for (let n = 0; n < 2 && k < order.length; n++, k++) {
        const c = cells[order[k]]; c.classList.add('on');
        setTimeout(() => { c.classList.remove('on'); c.classList.add('done'); }, 140);
      }
      if (k < order.length) setTimeout(step, 38); else setTimeout(() => b.remove(), 400);
    };
    step();
  }
  function tile(p, items, idx){
    const el = document.createElement('div');
    el.className = 'tile ' + (p.s || 'w4 h2') + (p.mob ? ' ' + p.mob : '') + (VERT.has(p.id) ? ' vert' : '');
    if (p.f) el.dataset.f = p.f;
    el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', 'Watch ' + p.t);
    const wide = /w12|w8/.test(p.s), cols = wide ? 10 : 6, rows = wide ? 5 : 4;
    el.innerHTML = `<img src="${p.id}.jpg" alt="" loading="lazy">
      <video muted loop playsinline preload="none" data-src="${p.id}-loop.mp4"></video>
      ${still ? '' : `<div class="buckets" data-c="${cols}" data-r="${rows}" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${'<span></span>'.repeat(cols * rows)}</div>`}
      <span class="tag">Watch the film</span>
      <div class="meta"><h3>${p.t}</h3><div class="cat">${p.c}</div></div>`;
    const go = () => openLB(items, idx);
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    return el;
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target.querySelector('video');
    if (e.isIntersecting) {
      renderIn(e.target);
      if (!v.src) v.src = v.dataset.src;
      v.muted = true;
      v.play().then(() => e.target.classList.add('playing')).catch(()=>{});
    } else v.pause();
  }), {threshold:.3});
  function fill(el, items){ items.forEach((p, i) => { const t = tile(p, items, i); el.appendChild(t); io.observe(t); }); }

  /* ---------- cursor, parallax, progress ---------- */
  let cx = innerWidth / 2, cy = innerHeight / 2, mx = 0, my = 0, tx = 0, ty = 0;
  const cursor = $('#cursor');
  if (fine) {
    addEventListener('pointermove', e => {
      cx = e.clientX; cy = e.clientY; mx = cx / innerWidth - .5; my = cy / innerHeight - .5;
      cursor.classList.add('on'); cursor.style.transform = `translate(${cx}px,${cy}px)`;
    }, {passive:true});
    document.addEventListener('pointerover', e => cursor.classList.toggle('big', !!e.target.closest('.tile,.ytile,.fb-hit,.facade,.caplist li')));
  }
  const pars = [...document.querySelectorAll('.par')], prog = $('#progress');
  function frame(){
    tx += (mx - tx) * .06; ty += (my - ty) * .06;
    const vh = innerHeight;
    pars.forEach(el => {
      const d = +el.dataset.depth || 0, s = +el.dataset.scroll || 0;
      const r = el.parentElement.getBoundingClientRect();
      el.style.transform = `translate3d(${tx * d * 70}px,${ty * d * 50 + (r.top + r.height / 2 - vh / 2) * s}px,0)`;
    });
    document.querySelectorAll('.tile img, .tile video').forEach(m => {
      const r = m.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      m.style.transform = `translate3d(0,${((r.top + r.height / 2) - vh / 2) / vh * -24}px,0)`;
    });
    if (prog) prog.style.transform = `scaleX(${scrollY / Math.max(1, document.body.scrollHeight - vh)})`;
    requestAnimationFrame(frame);
  }
  if (!still) requestAnimationFrame(frame);
  const nav = $('#nav'), onScroll = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, {passive:true}); onScroll();
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- hero: the frame buffer renders every shot ---------- */
  function heroRender(){
    const ids = D.hero, byId = Object.fromEntries(D.home.map(p => [p.id, p]));
    const homeIdx = id => D.home.findIndex(p => p.id === id);
    const v = $('#fbVideo'), cv = $('#fbCanvas'), ctx = cv.getContext('2d');
    const shotsEl = $('#hShots'), SLIDE = 7000, RENDER = 2200;
    ids.forEach((id, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Show ' + byId[id].t); b.onclick = () => go(i); shotsEl.appendChild(b); });
    shotsEl.style.setProperty('--dur', SLIDE + 'ms');
    let si = -1, t0 = 0, order = [], cols = 0, rows = 0, tw = 0, th = 0, timer, dpr = Math.min(devicePixelRatio || 1, 2);
    const preload = id => { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'video'; l.href = id + '-loop.mp4'; document.head.appendChild(l); };

    function layout(){
      const r = cv.getBoundingClientRect();
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      const target = r.width < 700 ? 54 : 96;
      cols = Math.max(4, Math.round(r.width / target)); rows = Math.max(3, Math.round(r.height / target));
      tw = cv.width / cols; th = cv.height / rows;
      order = spiral(cols, rows);
    }
    addEventListener('resize', layout); layout();

    let poster = null;
    const source = () => (v.readyState >= 2 && !v.paused) ? v : (poster && poster.complete && poster.naturalWidth ? poster : null);
    function coverRect(src){
      const vw = src.videoWidth || src.naturalWidth || 16, vh = src.videoHeight || src.naturalHeight || 9, ca = cv.width / cv.height, va = vw / vh;
      if (va > ca) { const w = vh * ca; return [(vw - w) / 2, 0, w, vh]; }
      const h = vw / ca; return [0, (vh - h) / 2, vw, h];
    }

    function draw(now){
      const el = now - t0, N = order.length;
      const done = Math.min(N, Math.floor(Math.max(0, el - 250) / RENDER * N));
      const sec = Math.min(Math.max(0, el / 1000), (RENDER + 250) / 1000 * (done < N ? 99 : 1));
      $('#hBk').textContent = `Buckets ${done}/${N}`;
      $('#hTm').textContent = `Time ${pad(Math.floor(sec / 60))}:${(sec % 60).toFixed(2).padStart(5, '0')}`;
      $('#hFr').textContent = `Frame ${pad(Math.floor((v.currentTime || 0) * 30) + 1, 4)}`;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const src = source();
      if (done < N && src) {
        const [sx, sy, sw, sh] = coverRect(src);
        ctx.drawImage(src, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
        // clay pass: desaturate with a blend mode (works on every browser, including older iPhones)
        ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(60,60,60,1)'; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.globalCompositeOperation = 'source-over';
        // grid of the unrendered frame
        ctx.strokeStyle = 'rgba(238,233,224,.06)'; ctx.lineWidth = 1;
        for (let k = 0; k < done; k++) {
          const i = order[k], x = (i % cols) * tw, y = Math.floor(i / cols) * th;
          ctx.clearRect(Math.floor(x), Math.floor(y), Math.ceil(tw) + 1, Math.ceil(th) + 1);
        }
        // active buckets
        ctx.strokeStyle = '#d4a64a'; ctx.lineWidth = 2 * dpr; const L = Math.min(tw, th) * .28;
        for (let k = done; k < Math.min(N, done + 8); k++) {
          const i = order[k], x = (i % cols) * tw + 3, y = Math.floor(i / cols) * th + 3, w = tw - 6, h = th - 6;
          ctx.fillStyle = 'rgba(212,166,74,.10)'; ctx.fillRect(x, y, w, h);
          ctx.beginPath();
          ctx.moveTo(x, y + L); ctx.lineTo(x, y); ctx.lineTo(x + L, y);
          ctx.moveTo(x + w - L, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + L);
          ctx.moveTo(x + w, y + h - L); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - L, y + h);
          ctx.moveTo(x + L, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - L);
          ctx.stroke();
        }
        $('#hState').textContent = 'Rendering';
      } else if (done >= N) {
        $('#hState').textContent = 'Final';
      }
      requestAnimationFrame(draw);
    }

    function go(n){
      si = (n + ids.length) % ids.length;
      const id = ids[si], p = byId[id];
      poster = new Image(); poster.src = id + '.jpg';
      v.muted = true; v.poster = id + '.jpg'; v.src = id + '-loop.mp4'; v.play().catch(()=>{});
      t0 = performance.now() + 120;
      $('#hTitle').textContent = p.t; $('#hCat').textContent = p.c;
      $('#hIdx').textContent = `${pad(si + 1)} / ${pad(ids.length)}`;
      [...shotsEl.children].forEach((b, i) => b.className = i < si ? 'done' : '');
      void shotsEl.offsetWidth; shotsEl.children[si].className = 'run';
      preload(ids[(si + 1) % ids.length]);
      clearTimeout(timer); timer = setTimeout(() => go(si + 1), SLIDE);
    }
    $('#fbHit').onclick = () => openLB(D.home, homeIdx(ids[si]));
    go(0);
    if (!still) requestAnimationFrame(draw); else $('#hState').textContent = 'Final';
  }

  /* ---------- home ---------- */
  function initHome(){
    heroRender();
    fill($('#grid'), D.home);
    fill($('#bdGrid'), D.breakdowns);

    const peek = $('#peek'), pv = peek.querySelector('video');
    if (fine) {
      document.querySelectorAll('#caplist li').forEach(li => {
        li.addEventListener('mouseenter', () => { if (!pv.src.endsWith(li.dataset.v)) pv.src = li.dataset.v; pv.play().catch(()=>{}); peek.classList.add('on'); });
        li.addEventListener('mouseleave', () => { peek.classList.remove('on'); pv.pause(); });
      });
      let px = cx, py = cy;
      (function follow(){ px += (cx + 230 - px) * .15; py += (cy - py) * .15; peek.style.left = px + 'px'; peek.style.top = py + 'px'; requestAnimationFrame(follow); })();
    }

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
    fill($('#grid'), D.work);
    fill($('#bdGrid'), D.breakdowns);
    const lib = $('#lib'), libItems = D.library.map(p => ({...p, id: 'yt'}));
    D.library.forEach((p, i) => {
      const el = document.createElement('div');
      el.className = 'ytile'; el.dataset.f = p.f || ''; el.tabIndex = 0; el.setAttribute('role', 'button');
      el.innerHTML = `<img src="https://i.ytimg.com/vi/${p.yt}/hqdefault.jpg" alt="" loading="lazy"><div class="meta"><h3>${p.t}</h3><div class="cat">${p.c || ''}</div></div>`;
      el.onclick = () => openLB(libItems, i);
      el.onkeydown = e => { if (e.key === 'Enter') openLB(libItems, i); };
      lib.appendChild(el);
    });
    if (!D.library.length) lib.classList.add('hide');
    $('#filters').addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b));
      const f = b.dataset.f;
      document.querySelectorAll('#grid .tile, #lib .ytile').forEach(t => t.classList.toggle('hide', f !== 'all' && !(t.dataset.f || '').split(' ').includes(f)));
    });
  }

  /* phones in low-power / data-saver mode or in-app browsers block autoplay; the first tap counts as permission */
  function unlock(){
    document.querySelectorAll('video').forEach(v => {
      const r = v.getBoundingClientRect();
      if (!v.src || !v.paused || r.bottom < 0 || r.top > innerHeight) return;
      v.muted = true;
      v.play().then(() => { const t = v.closest('.tile'); if (t) t.classList.add('playing'); }).catch(()=>{});
    });
  }
  ['touchend','click','keydown'].forEach(ev => addEventListener(ev, unlock, {passive:true}));

  window.R13 = {initHome, initWork};
})();
