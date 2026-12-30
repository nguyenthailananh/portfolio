/* Scroll and hover motion for the home page. No dependencies.
 * Ideas and motion adapted from React Bits (reactbits.dev): ScrollStack, TiltedCard.
 * Copyright (c) 2026 David Haz, MIT + Commons Clause: may be used in a website, not resold or redistributed as components.
 * Without this file, or with reduced motion on, the page is complete and still. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var raf = 0, last = 0, vh = innerHeight, sy = scrollY;
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  // page position without transforms
  function topOf(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }

  /* ---- blocks: they stand up from a tilted plane as they scroll in, and lean towards the pointer ---- */
  var blocks = [];
  function block(sel, o) { $(sel).forEach(function (el, i) { blocks.push({ el: el, o: o, i: i, p: 0, tx: 0, ty: 0, gx: 0, gy: 0, y: 0, x: 0, drawn: '' }); }); }
  block('.sec-head', { rx: 50, y: 40 });
  block('.about2 .big,.atext', { rx: 24, y: 40 });
  block('.pool', { rx: 52, rz: -7, y: 90, s: 0.1, long: 1, tilt: 3 });
  block('.xrow,.skill,.edu div', { rx: 62, y: 26 });
  block('.deliver2', { rx: 20, ry: -28, y: 40, tilt: 9 });
  block('.certmini', { rx: 30, ry: 24, y: 70, tilt: 11, alt: 1 });
  block('.ocomp', { rx: 34, y: 80, s: 0.06, long: 1, tilt: 3.5 });
  block('.ccard', { rx: 38, y: 90, s: 0.08, long: 1 });
  block('.portrait > img', { tilt: 8, still: 1 });
  if (hover) blocks.forEach(function (b) {
    if (!b.o.tilt) return;
    if (!b.o.still) { b.glare = document.createElement('span'); b.glare.className = 'glare'; b.el.classList.add('tilts'); b.el.appendChild(b.glare); }
    var host = b.o.still ? b.el.parentNode : b.el;
    host.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return; var r = host.getBoundingClientRect();
      b.gx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); b.gy = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); b.on = 1; wake();
    });
    host.addEventListener('pointerleave', function () { b.gx = b.gy = 0; b.on = 0; wake(); });
  });
  function drawBlocks(k) {
    var busy = false;
    blocks.forEach(function (b) {
      var o = b.o, at = b.y - sy, goal = o.still ? 0 : clamp((at - vh * (o.long ? 0.42 : 0.7)) / (vh * (o.long ? 0.58 : 0.3)), 0, 1);
      if (at > vh * 1.3 || at + b.h < -300) { b.p = goal; if (b.far) return; b.far = 1; } else b.far = 0;
      b.p += (goal - b.p) * k; b.tx += (b.gx - b.tx) * k; b.ty += (b.gy - b.ty) * k;
      if (Math.abs(goal - b.p) + Math.abs(b.gx - b.tx) + Math.abs(b.gy - b.ty) > 0.002) busy = true; else { b.p = goal; b.tx = b.gx; b.ty = b.gy; }
      var side = o.alt && b.i % 2 ? -1 : 1, t = o.tilt || 0;
      var rx = b.p * (o.rx || 0) - b.ty * t, ry = b.p * (o.ry || 0) * side + b.tx * t;
      var s = !b.p && !b.tx && !b.ty ? '' : 'perspective(1200px) translateY(' + (b.p * (o.y || 0)).toFixed(1) + 'px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)' + (o.rz ? ' rotateZ(' + (b.p * o.rz).toFixed(2) + 'deg)' : '') + ' scale(' + (1 - b.p * (o.s || 0)).toFixed(3) + ')';
      if (s !== b.drawn) {
        b.drawn = s; b.el.style.transform = s; if (!o.still) b.el.style.opacity = b.p ? (1 - b.p * b.p * 0.85).toFixed(3) : '';
        if (b.glare) { b.el.style.setProperty('--gx', ((b.tx + 1) * 50).toFixed(1) + '%'); b.el.style.setProperty('--gy', ((b.ty + 1) * 50).toFixed(1) + '%'); b.el.style.setProperty('--px', (b.tx * 9).toFixed(1) + 'px'); b.el.style.setProperty('--py', (b.ty * 7).toFixed(1) + 'px'); }
      }
    });
    return busy;
  }

  /* ---- earlier projects: cards pin and stack, the next one slides over the last ---- */
  var PIN = 116, cards = [];
  function layoutStack() {
    var list = document.querySelector('.plist'), wide = innerWidth > 1000, y = topOf(list);
    cards.forEach(function (c) { c.el.style.transform = c.el.style.clipPath = c.el.style.opacity = c.el.style.visibility = ''; });
    list.classList.toggle('stack', wide); cards = [];
    $('.plist > .proj').forEach(function (el) { if (el.hidden) return; var h = el.offsetHeight; cards.push({ el: el, h: h, y: y, pin: wide && h + PIN + 16 <= vh }); el.classList.toggle('pin', wide && h + PIN + 16 <= vh); y += h + (wide ? 28 : 0); });
    list.end = y;
  }
  function drawStack() {
    if (innerWidth <= 1000 || !cards.length) return;
    var end = document.querySelector('.plist').end;
    cards.forEach(function (c) { c.at = c.pin ? Math.min(Math.max(c.y - sy, PIN), end - 28 - c.h - sy) : c.y - sy; });
    for (var z = cards.length - 1; z >= 0; z--) { var c0 = cards[z], n0 = cards[z + 1]; c0.end = c0.at + c0.h; if (n0 && c0.pin && n0.at < c0.end) c0.end = Math.min(c0.end, n0.at <= c0.at + 1 ? n0.end - 6 : Math.max(n0.end - 6, n0.at + 30)); }
    cards.forEach(function (c, i) {
      if (!c.pin) return; var depth = 0, cut = 0;
      for (var j = i + 1; j < cards.length; j++) depth += clamp(1 - (cards[j].at - c.at) / c.h, 0, 1);
      if (depth) cut = Math.max(0, c.at + c.h - c.end);
      var d = Math.min(depth, 3), s = depth ? 'perspective(1400px) translateY(' + (-13 * d).toFixed(1) + 'px) rotateX(' + (-2.5 * Math.min(d, 1)).toFixed(2) + 'deg) scale(' + (1 - 0.035 * d).toFixed(4) + ')' : '';
      if (s + cut === c.drawn) return; c.drawn = s + cut;
      c.el.style.transform = s; c.el.style.clipPath = cut ? 'inset(-20px -20px ' + cut.toFixed(0) + 'px -20px round 0 0 20px 20px)' : '';
      c.el.style.visibility = depth >= 2.98 ? 'hidden' : ''; c.el.style.setProperty('--shade', (Math.min(depth, 3) * 0.09).toFixed(3));
    });
  }

  function measure() {
    vh = innerHeight; sy = scrollY; layoutStack();
    blocks.forEach(function (b) { b.y = topOf(b.el); b.h = b.el.offsetHeight; });
    wake();
  }
  function frame(now) {
    raf = 0; var dt = clamp((now - last) / 1000, 0.001, 0.05); last = now; sy = scrollY;
    var busy = drawBlocks(1 - Math.exp(-dt * 9)); drawStack();
    if (busy) raf = requestAnimationFrame(frame);
  }
  addEventListener('scroll', wake, { passive: true });
  var w = 0; addEventListener('resize', function () { clearTimeout(w); w = setTimeout(measure, 120); });
  $('.filters button').forEach(function (b) { b.addEventListener('click', function () { setTimeout(measure, 0); }); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  addEventListener('load', measure);
  measure();
})();
