/* The showy layer: letters that fly in, arches that open, star dust under the pointer,
   a flight through the clouds from the map, and sky lanterns at the end.
   Everything here stands still when the effects switch is off; nothing here holds content. */
(function () {
  'use strict';
  var root = document.documentElement, curtain = document.getElementById('curtain');
  function fxOn() { return root.getAttribute('data-fx') !== 'off'; }
  function all(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  var intro = root.classList.contains('intro');
  if (intro) setTimeout(function () { root.classList.remove('intro'); }, 1900);
  if (!('IntersectionObserver' in window)) return;

  /* only what is on screen keeps animating */
  var near = new IntersectionObserver(function (es) {
    es.forEach(function (en) { en.target.classList.toggle('near', en.isIntersecting); });
  });
  all('.hero, .voyage, .isle').forEach(function (s) { near.observe(s); });

  /* ---------- titles, letter by letter ---------- */
  function split(el) {
    var n = 0;
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 1) return walk(c);
        if (c.nodeType !== 3) return;
        var frag = document.createDocumentFragment();
        c.textContent.normalize('NFC').split(/(\s+)/).forEach(function (word) {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span');
          w.className = 'fxw';
          w.setAttribute('aria-hidden', 'true');
          Array.from(word).forEach(function (ch) {
            var s = document.createElement('span');
            s.className = 'fxc';
            s.textContent = ch;
            s.style.setProperty('--i', n++);
            w.appendChild(s);
          });
          frag.appendChild(w);
        });
        node.replaceChild(frag, c);
      });
    })(el);
    el.classList.add('split');
  }
  var letters = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('go'); letters.unobserve(en.target); } });
  });
  all('h1, .voyage h2, .head h2, .ghost-word').forEach(function (el) {
    split(el);
    if (intro && el.closest('.hero')) el.style.setProperty('--d', '.75s');
    letters.observe(el);
  });

  /* ---------- each section arrives: the arch opens ---------- */
  var arrive = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      var s = en.target;
      s.classList.add('seen');
      arrive.unobserve(s);
      if (s.id === 'tong-ket' && fxOn()) setTimeout(function () { release(11); }, 700);
    });
  }, { rootMargin: '0px 0px -18% 0px' });
  all('.isle').forEach(function (s) { s.classList.add('fxr'); arrive.observe(s); });

  /* ---------- star dust and lanterns, on a sheet of glass above the page ----------
     Each spark is a small element the compositor moves. A full-screen 2D canvas did this job
     before, and it crashed the graphics process on Intel chips, which also froze the islands. */
  var glass = document.getElementById('spark');
  var paperLamp = (function () {
    var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), w = 30, h = 39;
    c.width = c.height = 144;
    x.translate(72, 72);
    var glow = x.createRadialGradient(0, 0, 0, 0, 0, 72);
    glow.addColorStop(0, 'rgba(190,212,255,.55)');
    glow.addColorStop(1, 'rgba(190,212,255,0)');
    x.fillStyle = glow;
    x.fillRect(-72, -72, 144, 144);
    x.beginPath();
    x.moveTo(-w * 0.36, h * 0.5);
    x.bezierCurveTo(-w * 0.82, -h * 0.08, -w * 0.6, -h * 0.6, 0, -h * 0.6);
    x.bezierCurveTo(w * 0.6, -h * 0.6, w * 0.82, -h * 0.08, w * 0.36, h * 0.5);
    x.closePath();
    var paper = x.createLinearGradient(0, -h * 0.6, 0, h * 0.5);
    paper.addColorStop(0, '#8fb0ee');
    paper.addColorStop(1, '#f6f9ff');
    x.fillStyle = paper;
    x.fill();
    x.strokeStyle = 'rgba(36,67,138,.65)';
    x.lineWidth = 2;
    x.stroke();
    x.fillStyle = '#24438a';
    x.fillRect(-w * 0.36, h * 0.5, w * 0.72, 4);
    return 'url(' + c.toDataURL() + ')';
  })();
  function spark(kind, size, frames, timing) {
    if (!glass.animate || glass.childElementCount > 150) return null;
    var el = document.createElement('i');
    el.className = kind;
    el.style.width = el.style.height = size.toFixed(1) + 'px';
    el.style.margin = (-size / 2).toFixed(1) + 'px';
    glass.appendChild(el);
    el.animate(frames, timing).onfinish = function () { el.remove(); };
    return el;
  }
  function at(x, y, more) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' + (more || ''); }
  var INK = ['#ffffff', '#8fb0ee', '#dbe6ff', '#5a7fd0'];
  function dust(x, y, n, speed, size) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = speed * (0.35 + Math.random() * 0.65), life = 0.55 + Math.random() * 0.55;
      var dx = Math.cos(a) * v * life * 0.6, dy = (Math.sin(a) * v - speed * 0.25) * life * 0.7, turn = Math.random() * 90;
      var el = spark('dot', size * (1.1 + Math.random() * 1.2), [
        { transform: at(x, y, ' rotate(' + turn + 'deg)'), opacity: 1 },
        { transform: at(x + dx * 0.75, y + dy * 0.75 + 8, ' rotate(' + (turn + 100) + 'deg) scale(.8)'), opacity: 0.9, offset: 0.55 },
        { transform: at(x + dx, y + dy + 45 * life, ' rotate(' + (turn + 180) + 'deg) scale(.35)'), opacity: 0 }
      ], { duration: life * 1000, easing: 'ease-out' });
      if (el) el.style.background = INK[(Math.random() * INK.length) | 0];
    }
  }
  function ring(x, y) {
    spark('ring', 100, [{ transform: at(x, y, ' scale(.12)'), opacity: 1 }, { transform: at(x, y, ' scale(1)'), opacity: 0 }], { duration: 500, easing: 'ease-out' });
  }
  function release(n) {
    for (var i = 0; i < n; i++) {
      var time = 5.5 + Math.random() * 3, size = (16 + Math.random() * 15) * 4.8;
      var x = innerWidth * (0.04 + 0.92 * Math.random()), y = innerHeight + 30, drift = (Math.random() - 0.5) * 24 * time;
      var rise = (innerHeight * 0.9 + 80) * (0.8 + Math.random() * 0.35), sway = Math.random() < 0.5 ? 14 : -14, frames = [];
      for (var k = 0; k <= 8; k++) frames.push({ transform: at(x + drift * k / 8 + (k % 2 ? sway : -sway), y - rise * k / 8), opacity: k === 0 ? 0 : k < 6 ? 1 : (8 - k) / 3, offset: k / 8 });
      var el = spark('lamp', size, frames, { duration: time * 1000, delay: i * 160, fill: 'backwards' });
      if (el) el.style.backgroundImage = paperLamp;
    }
  }

  var lx = 0, ly = 0;
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !fxOn()) return;
    if (Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly) < 26) return;
    lx = e.clientX;
    ly = e.clientY;
    dust(lx, ly, 1, 40, 7);
  }, { passive: true });
  addEventListener('pointerdown', function (e) {
    if (!fxOn() || e.target.closest('dialog')) return;
    dust(e.clientX, e.clientY, 14, 190, 9);
    ring(e.clientX, e.clientY);
  }, { passive: true });
  all('.stage').forEach(function (st) {
    st.addEventListener('poke', function () {
      var r = st.getBoundingClientRect();
      if (fxOn()) dust(r.left + r.width / 2, r.top + r.height * 0.45, 34, 280, 11);
    });
  });
  var button = document.getElementById('lanterns');
  if (button) button.addEventListener('click', function () { if (fxOn()) release(22); });

  /* ---------- from the map: the clouds close, we arrive, the clouds part ---------- */
  var flying = false;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('.isle-label');
    if (!a || !fxOn() || flying || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var href = a.getAttribute('href'), target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    flying = true;
    root.classList.remove('intro');
    curtain.className = 'in';
    setTimeout(function () {
      try { history.pushState(null, '', href); } catch (err) {}
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      curtain.className = 'out';
      setTimeout(function () { curtain.className = ''; flying = false; }, 750);
    }, 470);
  });
})();
