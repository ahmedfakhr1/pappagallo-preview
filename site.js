(function () {
  var d = document.documentElement, c = d.classList, KEY = 'pappagallo-intro', K = 0.566;

  /* intro veil (first visit) or plain brand cover (repeat visits) */
  (function () {
    if (!c.contains('veil') && !c.contains('hold')) return;
    var first = c.contains('veil'), MIN = first ? 1200 : 0, CAP = first ? 2500 : 3000;
    var line = document.querySelector('.veil-line i'), done = false, jobs = [], got = 0;
    function step() { got++; if (line) line.style.transform = 'scaleX(' + Math.min(1, got / jobs.length) + ')'; }
    function img(i) {
      if (!i) return Promise.resolve();
      var p = i.complete && i.naturalWidth ? Promise.resolve() : new Promise(function (r) { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); });
      return p.then(function () { return i.decode ? i.decode().catch(function () {}) : 0; });
    }
    var faces = ['800 1em Outfit', '400 1em "DM Sans"', '500 1em "DM Sans"', '700 1em "DM Sans"'];
    jobs.push(document.fonts && document.fonts.load ? Promise.all(faces.map(function (f) { return document.fonts.load(f); })) : Promise.resolve());
    jobs.push(img(document.querySelector('.hero-logo') || document.querySelector('.brand img')));
    var ph = document.querySelector('.polaroid img');
    if (ph && ph.getBoundingClientRect().top < innerHeight) jobs.push(img(ph));
    if (first) jobs.push(img(document.querySelector('.veil-logo')));
    jobs.forEach(function (j) { j.then(step, step); });
    function lift() {
      if (done) return; done = true;
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      if (line) line.style.transform = 'scaleX(1)';
      if (c.contains('rm')) { c.remove('veil', 'hold'); return; }
      c.add('lift');
      setTimeout(function () { c.remove('veil', 'hold', 'lift'); }, 800);
    }
    Promise.all(jobs).then(function () { setTimeout(lift, Math.max(0, MIN - performance.now())); });
    setTimeout(lift, Math.max(0, CAP - performance.now()));
  })();

  /* the split line: their angle, always running through the parrot, as in their own graphic */
  var splits = [].slice.call(document.querySelectorAll('.split'));
  function place() {
    splits.forEach(function (s) {
      var box = s.parentElement, mark = box.querySelector('.hero-logo, .order-mark');
      if (!mark) return;
      var b = box.getBoundingClientRect(), m = mark.getBoundingClientRect();
      if (!m.width) return;
      var px = m.left - b.left + m.width * 0.5, py = m.top - b.top + m.height * 0.40;
      s.style.setProperty('--yl', (py + px * K).toFixed(1) + 'px');
      s.style.setProperty('--yr', (py - (b.width - px) * K).toFixed(1) + 'px');
    });
  }
  place();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  addEventListener('load', place);
  var rz; addEventListener('resize', function () { cancelAnimationFrame(rz); rz = requestAnimationFrame(place); });

  /* header: transparent over the home split, white once the page moves */
  var hd = document.querySelector('.hd');
  function solid() { if (hd) hd.classList.toggle('solid', scrollY > 24 || !hd.classList.contains('hd-home')); }
  solid();

  /* phone bottom bar: away while scrolling down and over the footer */
  var bb = document.querySelector('.bb'), lastY = scrollY, overFoot = false, ft = document.querySelector('.ft');
  if (bb && ft && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { overFoot = es[0].isIntersecting; bar(); }, { rootMargin: '0px 0px -40px 0px' }).observe(ft);
  function bar() {
    if (!bb) return;
    var y = scrollY, down = y > lastY + 4, up = y < lastY - 4;
    if (overFoot || (down && y > 200)) bb.classList.add('away'); else if (up || y < 200) bb.classList.remove('away');
    if (down || up) lastY = y;
  }
  addEventListener('scroll', function () { solid(); bar(); }, { passive: true });

  /* drawer */
  var dr = document.getElementById('drawer'), tog = document.querySelector('.tog');
  function drawer(open) {
    if (!dr) return;
    dr.classList.toggle('open', open); dr.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) dr.removeAttribute('inert'); else dr.setAttribute('inert', '');
    if (tog) tog.setAttribute('aria-expanded', open ? 'true' : 'false');
    d.style.overflow = open ? 'hidden' : '';
    if (open) { var f = dr.querySelector('.x-close'); if (f) f.focus(); } else if (tog) tog.focus({ preventScroll: true });
  }
  if (tog) tog.addEventListener('click', function () { drawer(true); });
  if (dr) {
    dr.addEventListener('click', function (e) { if (e.target.closest('.x-close') || e.target.closest('a')) drawer(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && dr.classList.contains('open')) drawer(false); });
  }

  /* the one AR button */
  var dlg = document.getElementById('ar');
  document.addEventListener('click', function (e) {
    if (!dlg) return;
    if (e.target.closest('[data-ar]')) { e.preventDefault(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
    if (e.target.closest('[data-close]')) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  });
  if (dlg) dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  /* menu page: chips follow the reader */
  var chips = [].slice.call(document.querySelectorAll('.chips a')), row = document.querySelector('.chips-in');
  if (chips.length && 'IntersectionObserver' in window) {
    var groups = chips.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }), seen = {};
    function mark(i) {
      chips.forEach(function (a, k) { a.classList.toggle('on', k === i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      var a = chips[i];
      if (row && row.scrollWidth > row.clientWidth + 2) row.scrollTo({ left: a.offsetLeft - (row.clientWidth - a.offsetWidth) / 2, behavior: c.contains('rm') ? 'auto' : 'smooth' });
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      for (var i = 0; i < groups.length; i++) if (seen[groups[i].id]) { mark(i); return; }
    }, { rootMargin: '-30% 0px -60% 0px' });
    groups.forEach(function (g) { if (g) io.observe(g); });
    mark(0);
  }

  /* pick your scoop: cup or cone, up to two flavours, price from the menu */
  var sc = document.querySelector('.scoop');
  if (sc) {
    var size = 'cup', picked = [], price = { cup: sc.dataset.cup, cone: sc.dataset.cone };
    var fls = [].slice.call(sc.querySelectorAll('.fl')), szs = [].slice.call(sc.querySelectorAll('.sz'));
    var outS = sc.querySelector('.pick-size'), outF = sc.querySelector('.pick-f'), outP = sc.querySelector('.pp'), hint = sc.querySelector('.scoop-hint');
    function draw() {
      szs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.size === size ? 'true' : 'false'); });
      fls.forEach(function (b) {
        var on = picked.indexOf(b.dataset.f) > -1;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (!on && picked.length >= 2) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
      });
      outS.textContent = size === 'cup' ? 'Cup' : 'Cone';
      outF.textContent = picked.length ? picked.join(' + ') : 'No flavour yet';
      outP.textContent = price[size];
      hint.textContent = picked.length >= 2 ? 'Two flavours picked. Tap one to swap it.' : 'Tap up to two flavours.';
    }
    szs.forEach(function (b) { b.addEventListener('click', function () { size = b.dataset.size; draw(); }); });
    fls.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.f, i = picked.indexOf(f);
        if (i > -1) picked.splice(i, 1); else if (picked.length < 2) picked.push(f);
        draw();
      });
    });
    draw();
  }
})();
