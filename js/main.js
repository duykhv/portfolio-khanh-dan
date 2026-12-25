/* Page behaviour: sky, scroll, bubbles, report and picture viewers, effects switch. */
(function () {
  'use strict';
  var root = document.documentElement;
  function fxOn() { return root.getAttribute('data-fx') !== 'off'; }
  function all(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  /* effects switch */
  var fx = document.getElementById('fx');
  function label() { fx.textContent = 'Hiệu ứng: ' + (fxOn() ? 'bật' : 'tắt'); fx.setAttribute('aria-pressed', fxOn()); }
  fx.addEventListener('click', function () {
    var off = fxOn();
    if (off) root.setAttribute('data-fx', 'off'); else root.removeAttribute('data-fx');
    try { localStorage.setItem('kd-fx', off ? 'off' : 'on'); } catch (e) {}
    label();
    dispatchEvent(new Event('resize'));
  });
  label();

  /* behind the page: faint cloud drifting and eight-point stars that breathe */
  var sky = document.getElementById('sky'), g = sky.getContext('2d'), W = 0, H = 0, puff, clouds = [], stars = [];
  function sprite() {
    var c = document.createElement('canvas'); c.width = 320; c.height = 200;
    var x = c.getContext('2d');
    [[90, 112, 58], [150, 88, 72], [218, 104, 60], [265, 126, 40], [52, 130, 36], [160, 126, 62]].forEach(function (b) {
      var r = x.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
      r.addColorStop(0, 'rgba(160,185,240,.6)'); r.addColorStop(0.7, 'rgba(160,185,240,.28)'); r.addColorStop(1, 'rgba(160,185,240,0)');
      x.fillStyle = r; x.beginPath(); x.arc(b[0], b[1], b[2], 0, 7); x.fill();
    });
    return c;
  }
  function size() {
    W = sky.width = innerWidth; H = sky.height = innerHeight;
    if (!clouds.length) {
      for (var i = 0; i < (W < 700 ? 4 : 7); i++) clouds.push({ x: Math.random(), y: Math.random(), s: 1 + Math.random() * 1.6, v: 0.000006 + Math.random() * 0.000012, a: 0.16 + Math.random() * 0.2 });
      for (var k = 0; k < (W < 700 ? 22 : 46); k++) stars.push({ x: Math.random(), y: Math.random(), r: Math.random() < 0.12 ? 7 + Math.random() * 6 : 1.5 + Math.random() * 2.5, p: Math.random() * 6 });
    }
  }
  function spark(x, y, r) {
    g.beginPath();
    for (var i = 0; i < 16; i++) {
      var a = i * Math.PI / 8, d = i % 2 ? r * 0.26 : (i % 4 ? r * 0.62 : r);
      g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.closePath(); g.fill();
  }
  function drawSky(t) {
    g.clearRect(0, 0, W, H);
    var sy = scrollY;
    function wrap(v, m) { return ((v % m) + m) % m; }
    clouds.forEach(function (c) {
      var w = 320 * c.s, h = 200 * c.s;
      g.globalAlpha = c.a;
      g.drawImage(puff, ((c.x + t * c.v) % 1) * (W + w) - w, wrap(c.y * (H + h) - sy * 0.08 * c.s, H + h) - h, w, h);
    });
    g.fillStyle = '#dbe5ff';
    stars.forEach(function (s) {
      g.globalAlpha = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.0011 + s.p * 3));
      spark(s.x * W, wrap(s.y * H - sy * (s.r > 5 ? 0.22 : 0.07), H), s.r);
    });
    if (fxOn()) passing(t, sy);
    g.globalAlpha = 1;
  }
  var meteor = null, nextMeteor = 1800, flock = null, nextFlock = 2600;
  function passing(t, sy) {
    if (!meteor && t > nextMeteor) meteor = { t: t, x: W * (0.15 + Math.random() * 0.85), y: H * Math.random() * 0.45 };
    if (meteor) {
      var k = (t - meteor.t) / 900;
      if (k >= 1) { meteor = null; nextMeteor = t + 1600 + Math.random() * 3800; }
      else {
        var x = meteor.x - k * 420, y = meteor.y + k * 210;
        var tail = g.createLinearGradient(x, y, x + 150, y - 75);
        tail.addColorStop(0, 'rgba(255,255,255,.95)'); tail.addColorStop(1, 'rgba(160,188,255,0)');
        g.globalAlpha = Math.sin(k * Math.PI); g.strokeStyle = tail; g.lineWidth = 2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + 150, y - 75); g.stroke();
        g.fillStyle = '#fff'; spark(x, y, 7);
      }
    }
    if (!flock && t > nextFlock) flock = { t: t, y: H * (0.14 + Math.random() * 0.6), dir: Math.random() < 0.5 ? 1 : -1 };
    if (flock) {
      var u = (t - flock.t) / 13000;
      if (u >= 1) { flock = null; nextFlock = t + 4000 + Math.random() * 7000; }
      else {
        var fx0 = flock.dir > 0 ? -160 + u * (W + 320) : W + 160 - u * (W + 320);
        g.globalAlpha = 0.85; g.strokeStyle = '#eef3ff'; g.lineWidth = 1.8; g.lineJoin = 'round';
        [[0, 0, 13], [-34, -20, 10], [-40, 18, 11], [-70, -38, 8], [-78, 32, 9], [-112, -4, 7]].forEach(function (b, i) {
          var bx = fx0 + b[0] * flock.dir, by = flock.y + b[1] + Math.sin(t * 0.002 + i) * 6 - Math.sin(u * Math.PI) * 50;
          var flap = Math.sin(t * 0.009 + i * 1.3) * b[2] * 0.55;
          g.beginPath(); g.moveTo(bx - b[2], by - flap); g.quadraticCurveTo(bx - b[2] * 0.4, by - flap * 0.4 - 4, bx, by);
          g.quadraticCurveTo(bx + b[2] * 0.4, by - flap * 0.4 - 4, bx + b[2], by - flap); g.stroke();
        });
      }
    }
    /* one balloon, far away, climbing as the page is read */
    var bx = (W < 700 ? W * 0.9 : W * 0.055) + Math.sin(t * 0.0004) * 14;
    var by = H * 0.78 - Math.min(H * 0.6, sy * 0.03) + Math.sin(t * 0.0011) * 9, r = W < 700 ? 9 : 17;
    g.globalAlpha = 0.8; g.fillStyle = '#c6d3f4';
    g.beginPath(); g.arc(bx, by, r, Math.PI * 0.85, Math.PI * 2.15); g.quadraticCurveTo(bx + r * 0.5, by + r * 1.1, bx + r * 0.22, by + r * 1.35);
    g.lineTo(bx - r * 0.22, by + r * 1.35); g.quadraticCurveTo(bx - r * 0.5, by + r * 1.1, bx - r * 0.89, by + r * 0.45); g.fill();
    g.fillStyle = '#5a7fd0'; g.beginPath(); g.ellipse(bx, by + r * 0.1, r * 0.36, r, 0, 0, 7); g.fill();
    g.fillStyle = '#eef3ff'; g.fillRect(bx - r * 0.24, by + r * 1.6, r * 0.48, r * 0.34);
  }
  puff = sprite(); size();
  var lastSky = 0, drawnY = -1;
  (function tick(t) {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    if (fxOn()) { if (t - lastSky > 40 || (scrollY !== drawnY && t - lastSky > 30)) { drawSky(t || 0); lastSky = t; drawnY = scrollY; } }
    else if (drawnY !== scrollY) { drawSky(9000); drawnY = scrollY; }
  })(0);
  addEventListener('resize', function () { size(); drawnY = -1; });

  /* scroll: the map window opens, the balloon tracks the read, the nav lights up */
  var win = document.querySelector('.window'), map = document.getElementById('map'), voyage = document.getElementById('ban-do');
  var rail = document.querySelector('.rail'), links = all('.top nav a'), sections = all('.isle'), current = '';
  function onScroll() {
    var p = fxOn() ? Math.min(1, Math.max(0, (innerHeight - win.getBoundingClientRect().top) / (innerHeight * 0.85))) : 1;
    win.style.setProperty('--open', p.toFixed(3));
    map.setAttribute('data-p', p.toFixed(3));
    var total = root.scrollHeight - innerHeight;
    rail.style.setProperty('--read', total > 0 ? (scrollY / total).toFixed(4) : 0);
    rail.classList.toggle('hide', voyage.getBoundingClientRect().bottom > innerHeight * 0.5);
    var id = '';
    sections.forEach(function (s) { if (s.getBoundingClientRect().top < innerHeight * 0.45) id = s.id; });
    if (id !== current) {
      current = id;
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id;
        a.setAttribute('aria-current', on);
        if (on) { var n = a.closest('nav'); n.scrollTo({ left: a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2, behavior: fxOn() ? 'smooth' : 'auto' }); }
      });
    }
  }
  var asked = false;
  addEventListener('scroll', function () {
    if (asked) return;
    asked = true;
    requestAnimationFrame(function () { asked = false; onScroll(); });
  }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* the two cover cards lean a little toward the pointer */
  var cards = all('.card');
  document.querySelector('.hero').addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || !fxOn()) return;
    cards.forEach(function (c) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--tx', Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width)).toFixed(2));
      c.style.setProperty('--ty', Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height)).toFixed(2));
    });
  });
  document.querySelector('.hero').addEventListener('pointerleave', function () {
    cards.forEach(function (c) { c.style.removeProperty('--tx'); c.style.removeProperty('--ty'); });
  });

  /* blocks rise gently as they come into view */
  if ('IntersectionObserver' in window) {
    var rise = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rise.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    all('.sheet > .block, .sheet > .take, .sheet > .me').forEach(function (el) { el.classList.add('rise'); rise.observe(el); });
  }

  /* the recorded island replaces the still picture once it has arrived */
  all('.stage').forEach(function (st) {
    var m = st.querySelector('.moving');
    function show() { st.classList.add('live'); }
    if (m.complete && m.naturalWidth) show(); else m.addEventListener('load', show);
    st.addEventListener('click', function () { st.dispatchEvent(new CustomEvent('poke')); });
  });
  /* an island on the map is as good a link as its name */
  all('.spot img').forEach(function (img) { img.addEventListener('click', function () { img.parentNode.querySelector('.isle-label').click(); }); });

  /* the little cloud friend talks */
  all('.frame .stage').forEach(function (st) {
    var lines = (st.getAttribute('data-say') || '').split('|'), k = 0, say = st.querySelector('.say'), timer;
    function talk() {
      say.textContent = lines[k++ % lines.length];
      say.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(function () { say.classList.remove('on'); }, 3600);
    }
    st.addEventListener('poke', talk);
    st.closest('.frame').querySelector('.ask').addEventListener('click', function () { st.dispatchEvent(new CustomEvent('poke')); });
  });

  /* report viewer and picture zoom */
  var viewer = document.getElementById('viewer'), zoom = document.getElementById('zoom');
  function open(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); document.body.style.overflow = 'hidden'; }
  [viewer, zoom].forEach(function (d) {
    d.addEventListener('close', function () { document.body.style.overflow = ''; });
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.x')) d.close(); });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-report]');
    if (b) {
      var n = +b.getAttribute('data-report'), count = +b.getAttribute('data-pages'), box = viewer.querySelector('.pages');
      viewer.querySelector('.vt').textContent = 'Báo cáo Bài ' + n + ', ' + count + ' trang';
      viewer.querySelector('.dl').href = 'assets/pdf/' + window.REPORTS[n] + '.pdf';
      box.textContent = '';
      for (var i = 1; i <= count; i++) {
        var im = new Image();
        im.loading = 'lazy'; im.width = 1100; im.height = 1555;
        im.style.height = 'auto';
        im.alt = 'Bài ' + n + ', trang ' + i;
        im.src = 'assets/pages/b' + n + '-' + i + '.webp';
        box.appendChild(im);
      }
      open(viewer);
      box.scrollTop = 0;
      return;
    }
    var z = e.target.closest('[data-zoom]');
    if (z && !(e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      var img = z.querySelector('img');
      zoom.querySelector('img').src = z.getAttribute('href');
      zoom.querySelector('img').alt = img.alt;
      zoom.querySelector('p').textContent = img.alt;
      open(zoom);
    }
  });
})();
