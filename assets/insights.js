/* Motion for insights.html: the fan of covers, the turning phone, the concept map and cards that rise as they scroll in.
 * No dependencies. Without this file the page is complete and still. */
(function () {
  var $ = function (s) { return [].slice.call(document.querySelectorAll(s)); }, one = function (s) { return document.querySelector(s); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* jump bar: mark the section being read */
  var tabs = $('.tile'), cats = $('.cat');
  function mark() {
    var now = -1; cats.forEach(function (c, i) { if (c.getBoundingClientRect().top < innerHeight * 0.45) now = i; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) now = cats.length - 1;
    tabs.forEach(function (t, i) { if (i === now) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
  }

  /* pointer position over an element, eased */
  var pads = [];
  function pad(host, draw) {
    var p = { x: 0, y: 0, tx: 0, ty: 0, draw: draw }; pads.push(p);
    if (still || !hover || !host) return p;
    host.addEventListener('pointermove', function (e) { var r = host.getBoundingClientRect(); p.tx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); p.ty = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); wake(); });
    host.addEventListener('pointerleave', function () { p.tx = p.ty = 0; wake(); });
    return p;
  }
  var deck = one('.deck'), shot = one('.f-dev .shot'), phone = one('.phone'), stage = one('.stage'), courses = $('.c-crs .vpanel');
  pad(one('.ihead'), function (x, y) { deck.style.setProperty('--mx', x.toFixed(3)); deck.style.setProperty('--my', y.toFixed(3)); });
  var nodes = $('.map [data-z]');
  pad(one('.f-ai'), function (x, y) { nodes.forEach(function (n) { var z = +n.getAttribute('data-z'); n.setAttribute('transform', 'translate(' + (x * z).toFixed(1) + ' ' + (y * z).toFixed(1) + ')'); }); });
  var chair = one('.rshot .vthumb');
  pad(one('.rshot'), function (x, y) { chair.style.transform = x || y ? 'rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg)' : ''; });
  var tilt = pad(stage, function () {});

  /* phone: front shows even courses, back shows odd ones */
  var faces = $('.phone .scr img'), dur = one('.phone .vdur'), at = -1, turn = 0;
  var info = courses.map(function (c) { var b = c.querySelector('.vthumb'); return { v: b.getAttribute('data-video'), t: b.getAttribute('data-title'), l: b.getAttribute('aria-label'), src: b.querySelector('img').getAttribute('src'), d: b.querySelector('.vdur').textContent }; });
  function face(k, i) { i = clamp(i, 0, info.length - 1); if (faces[k].getAttribute('src') !== info[i].src) faces[k].src = info[i].src; }
  function phoneGoal() {
    var mid = innerHeight / 2 + 40, i = 0;
    for (var j = 0; j < courses.length - 1; j++) {
      var a = courses[j].getBoundingClientRect(), b = courses[j + 1].getBoundingClientRect(), ca = a.top + a.height / 2, cb = b.top + b.height / 2;
      if (mid >= cb) { i = j + 1; continue; }
      if (mid > ca) { var f = clamp(((mid - ca) / (cb - ca) - 0.25) / 0.5, 0, 1); i = j + f * f * (3 - 2 * f); }
      break;
    }
    return i;
  }
  function drawPhone(k) {
    if (!stage.offsetWidth) return false;
    var goal = phoneGoal(); if (still) goal = Math.round(goal);
    turn = still ? goal : turn + (goal - turn) * k; if (Math.abs(goal - turn) < 0.001) turn = goal;
    var lo = Math.floor(turn), n = Math.round(turn);
    if (lo % 2) { face(1, lo); face(0, lo + 1); } else { face(0, lo); face(1, lo + 1); }
    if (n !== at) { at = n; phone.setAttribute('data-video', info[n].v); phone.setAttribute('data-title', info[n].t); phone.setAttribute('aria-label', info[n].l); dur.textContent = info[n].d; }
    var swing = Math.sin((turn - lo) * Math.PI);
    phone.style.transform = still ? (n % 2 ? 'rotateY(180deg)' : '') : 'rotateX(' + (4 - tilt.y * 8).toFixed(2) + 'deg) rotateY(' + (turn * 180 - 16 + tilt.x * 14).toFixed(2) + 'deg) rotateZ(' + (swing * 5 - 2).toFixed(2) + 'deg)';
    one('.phone .top').style.opacity = 1 - Math.min(1, swing * 3);
    one('.phone .top').style.transform = n % 2 ? 'rotateY(180deg) translateZ(24px)' : 'translateZ(24px)';
    return turn !== goal;
  }

  /* cards rise from a tilted plane */
  var rise = still ? [] : $('.f-kit,.f-ai,.f-dev .panel,.vfig,.c-rev .rshot,.note,.price').map(function (el) { return { el: el, p: 0, big: el.matches('.f-kit,.f-ai,.rshot') }; });
  function drawRise(k) {
    var busy = false;
    var tops = rise.map(function (r) { var y = 0, e = r.el; while (e) { y += e.offsetTop; e = e.offsetParent; } return y - scrollY; });
    rise.forEach(function (r, i) {
      var goal = clamp((tops[i] - innerHeight * 0.62) / (innerHeight * 0.38), 0, 1); r.p += (goal - r.p) * k;
      if (Math.abs(goal - r.p) > 0.002) busy = true; else r.p = goal;
      r.el.style.transform = r.p ? 'perspective(1200px) translateY(' + (r.p * (r.big ? 72 : 40)).toFixed(1) + 'px) rotateX(' + (r.p * (r.big ? 26 : 38)).toFixed(2) + 'deg)' : '';
      r.el.style.transformOrigin = '50% 0'; r.el.style.opacity = r.p ? (1 - r.p * r.p * 0.8).toFixed(3) : '';
    });
    return busy;
  }

  var raf = 0, last = 0;
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; var k = 1 - Math.exp(-clamp((now - last) / 1000, 0.001, 0.05) * 9), busy = false; last = now;
    mark();
    pads.forEach(function (p) { if (p.x === p.tx && p.y === p.ty) return; p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; if (Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) < 0.002) { p.x = p.tx; p.y = p.ty; } else busy = true; p.draw(p.x, p.y); });
    if (!still) {
      deck.style.setProperty('--s', clamp(scrollY / 600, 0, 1).toFixed(3));
      var r = shot.getBoundingClientRect(); shot.style.setProperty('--p', clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1).toFixed(3));
    }
    busy = drawPhone(k) || busy; busy = drawRise(k) || busy;
    if (busy) raf = requestAnimationFrame(frame);
  }
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); addEventListener('load', wake); wake();
})();
