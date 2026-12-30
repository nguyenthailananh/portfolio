/* Flat sunflowers, drawn here as SVG. No dependencies, no image files.
 * <div class="flowers" data-flowers="career|hero|pair|left|right|both|card"> gets its plants from the function of the same name.
 * Heads turn a little towards the pointer. With reduced motion they are simply there, in full bloom. */
(function () {
  var NS = 'http://www.w3.org/2000/svg', GOLDEN = Math.PI * (3 - Math.sqrt(5));
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); }, f1 = function (n) { return n.toFixed(1); };
  var out = function (t) { return 1 - Math.pow(1 - t, 3); };
  function el(tag, at, up) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (up) up.appendChild(e); return e; }
  function random(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* one plant: a path for the stem, leaves along it, a head at the top. r is the head's radius in px */
  function Plant(svg, o) {
    var rnd = random(o.seed * 7919 + 11), self = this, r = o.r; self.o = o; self.g = -1; self.yaw = 0; self.pitch = 0;
    var g = el('g', {}, svg);
    self.stem = el('path', { d: o.path, fill: 'none', stroke: 'var(--f-stem)', 'stroke-width': f1(clamp(r * 0.1, 4, 9)), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1.1' }, g);
    self.len = self.stem.getTotalLength();
    self.leaves = o.leaves.map(function (l) {
      var at = l.y == null ? l.t : self.atY(l.y), p = self.stem.getPointAtLength(at * self.len), L = l.size, w = L * 0.34, s = l.side;
      var n = el('g', {}, g);
      // two halves in two greens, the fold between them is the midrib
      el('path', { d: 'M0 0C' + [L * 0.12, -w * 1.5, L * 0.62, -w * 1.25, L, L * 0.04].map(f1).join(' ') + 'C' + [L * 0.7, -L * 0.04, L * 0.35, -L * 0.07, 0, 0].map(f1).join(' ') + 'Z', fill: 'var(--f-leaf)' }, n);
      el('path', { d: 'M0 0C' + [L * 0.35, -L * 0.07, L * 0.7, -L * 0.04, L, L * 0.04].map(f1).join(' ') + 'C' + [L * 0.66, w * 1.05, L * 0.16, w * 1.1, 0, 0].map(f1).join(' ') + 'Z', fill: 'var(--f-leaf2)' }, n);
      return { n: n, at: at, x: p.x, y: p.y, s: s, a: l.angle };
    });
    self.head = el('g', {}, g); self.petals = [];
    var ring = function (n, len, wide, off, fill, lift) {
      for (var i = 0; i < n; i++) self.petals.push({ n: el('path', { fill: fill }, self.head), a: (i + off + (rnd() - 0.5) * 0.36) / n * Math.PI * 2, l: r * len * (0.93 + rnd() * 0.14), w: r * wide * (0.88 + rnd() * 0.24), b: (rnd() - 0.5) * 0.3, lift: lift });
    };
    ring(17, 1, 0.21, 0, 'var(--f-petal2)', 0.05); ring(17, 0.9, 0.19, 0.5, 'var(--f-petal)', 0.16);
    self.disc = el('g', {}, self.head); var R = r * 0.42;
    el('circle', { r: f1(R), fill: '#3A2010' }, self.disc);
    var N = r > 60 ? 170 : r > 36 ? 90 : 48, dots = ['', ''];
    for (var i = 0; i < N; i++) { var t = Math.sqrt((i + 0.5) / N), d = R * 0.95 * t, a = i * GOLDEN, s = R * (N > 100 ? 0.034 : N > 60 ? 0.044 : 0.058); dots[t > 0.68 ? 1 : 0] += 'M' + f1(Math.cos(a) * d - s) + ' ' + f1(Math.sin(a) * d) + 'a' + s.toFixed(2) + ' ' + s.toFixed(2) + ' 0 1 0 ' + (2 * s).toFixed(2) + ' 0a' + s.toFixed(2) + ' ' + s.toFixed(2) + ' 0 1 0 ' + (-2 * s).toFixed(2) + ' 0'; }
    el('path', { d: dots[0], fill: '#7A4A1C' }, self.disc); el('path', { d: dots[1], fill: '#C98516' }, self.disc);
  }
  Plant.prototype.atY = function (y) { var a = 0, b = 1; for (var i = 0; i < 18; i++) { var m = (a + b) / 2; if (this.stem.getPointAtLength(m * this.len).y > y) a = m; else b = m; } return a; };
  Plant.prototype.draw = function (g, yaw, pitch) {
    if (g === this.g && yaw === this.yaw && pitch === this.pitch) return; this.g = g; this.yaw = yaw; this.pitch = pitch;
    var up = clamp(g / 0.8, 0.001, 1), open = out(clamp((g - 0.6) / 0.4, 0, 1)) * (this.o.bud ? 0.3 : 1), size = clamp(g * 3, 0, 1) * (0.45 + 0.55 * open), len = this.len, stem = this.stem;
    stem.setAttribute('stroke-dashoffset', (1 - up).toFixed(4));
    this.leaves.forEach(function (l) { var k = out(clamp((up - l.at) / 0.14, 0, 1)); l.n.setAttribute('transform', 'translate(' + f1(l.x) + ' ' + f1(l.y) + ') scale(' + (l.s * Math.max(k, 0.001)).toFixed(3) + ' ' + Math.max(k, 0.001).toFixed(3) + ') rotate(' + (l.a - (1 - k) * 40).toFixed(1) + ')'); });
    var p = stem.getPointAtLength(up * len); this.head.setAttribute('transform', 'translate(' + f1(p.x) + ' ' + f1(p.y) + ') scale(' + size.toFixed(3) + ')');
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), base = this.o.r * 0.3, r = this.o.r;
    var at = function (x, y, z) { return f1(x * cy + z * sy) + ' ' + f1(y * cp + (z * cy - x * sy) * sp); };
    this.petals.forEach(function (q) {
      var c = Math.cos(q.a), s = Math.sin(q.a), L = base + (q.l - base) * (0.35 + 0.65 * open), w = q.w * (0.55 + 0.45 * open);
      var pt = function (u, v) { var d = base + (L - base) * u; return at(c * d - s * v, s * d + c * v, r * (q.lift + (1 - open) * 0.5) * u); };
      q.n.setAttribute('d', 'M' + pt(0, -w * 0.4) + 'C' + pt(0.3, -w * 1.1) + ' ' + pt(0.72, -w * 0.95) + ' ' + pt(1, w * q.b) + 'C' + pt(0.74, w * 0.9) + ' ' + pt(0.3, w * 1.1) + ' ' + pt(0, w * 0.4) + 'Z');
    });
    this.disc.setAttribute('transform', 'matrix(' + [cy, -sy * sp, 0, cp, r * 0.1 * sy, r * 0.1 * cy * sp].map(function (n) { return n.toFixed(3); }).join(' ') + ')' + (open < 1 ? ' scale(' + (0.6 + 0.4 * open).toFixed(3) + ')' : ''));
  };

  var stemTo = function (x, h, top, lean) { return 'M' + f1(x) + ' ' + f1(h) + 'C' + [x + lean * 0.2, h - (h - top) * 0.4, x + lean * 1.3, top + (h - top) * 0.35, x + lean, top].map(f1).join(' '); };
  // a loose row of plants of different heights
  function row(w, h, list) { return list.map(function (p, i) { var x = p[0] * w, r = p[2], top = h * (1 - p[1]); return { seed: i * 3 + 5, r: r, bud: p[4], yaw: p[5] || 0, path: stemTo(x, h + 8, top, p[3] || 0), late: i % 3 * 0.18 + (i % 2) * 0.1, leaves: [{ t: 0.3 + (i % 3) * 0.06, side: i % 2 ? 1 : -1, size: r * 1.05, angle: -24 }, { t: 0.5 + (i % 2) * 0.05, side: i % 2 ? -1 : 1, size: r * 0.9, angle: -30 }] }; }); }
  function group(w, h, list) { return row(w, h, list.map(function (p) { return [(p[0] < 0 ? w + p[0] : p[0]) / w].concat(p.slice(1)); }).filter(function (p) { return p[0] * w > p[2] * 0.8 && p[0] * w < w - p[2] * 0.7; })); }
  var KINDS = {
    // the stem runs along the career list, one leaf for each job, and it blooms at the current one
    career: function (w, h, box) {
      var narrow = w < 160, r = narrow ? 44 : 100, x = w / 2, sway = narrow ? 5 : 16, top = r + 8, d = 'M' + f1(x) + ' ' + h, n = 6, y = h, step = (h - top) / n;
      for (var i = 0; i < n; i++) { var s = i % 2 ? 1 : -1; d += 'C' + [x + s * sway, y - step * 0.35, x + s * sway, y - step * 0.65, x, y - step].map(f1).join(' '); y -= step; }
      var b = box.getBoundingClientRect(), rows = [].slice.call(box.parentNode.querySelectorAll('.xrow')).slice(1);
      return [{ seed: 4, r: r, yaw: -0.3, path: d, leaves: rows.map(function (q, i) { var e = q.getBoundingClientRect(); return { y: Math.max(e.top - b.top + e.height / 2, top + r * 0.9), side: i % 2 ? 1 : -1, size: narrow ? 34 : 88, angle: -20 }; }) }];
    },
    hero: function (w, h) { var u = Math.min(w / 190, h / 300); return row(w, h, [[0.18, 0.4, 32 * u, -4, 0, 0.35], [0.82, 0.5, 38 * u, 6, 0, -0.3], [0.5, 0.8, 54 * u, 4, 0, 0.1]]); },
    pair: function (w, h) { return row(w, h, [[0.76, 0.47, 50, 10, 0, -0.35], [0.36, 0.72, 78, -10, 0, -0.45]]); },
    // loose groups with open ground between them. x is px from the left edge, or from the right when negative
    left: function (w, h) { return group(w, h, [[64, 0.5, 46, -8, 0, 0.3], [160, 0.7, 74, 8, 0, 0.15], [252, 0.36, 36, 4, 0, -0.2], [318, 0.52, 28, 14, 1, 0.3]]); },
    right: function (w, h) { return group(w, h, [[-430, 0.3, 24, -12, 1, 0.2], [-350, 0.5, 42, -6, 0, 0.4], [-246, 0.7, 76, -10, 0, -0.1], [-160, 0.34, 34, 4, 0, -0.4], [-70, 0.56, 56, 8, 0, -0.35]]); },
    both: function (w, h) { return group(w, h, (w > 900 ? [[70, 0.42, 40, -6, 0, 0.4], [140, 0.6, 26, 10, 1, 0.2]] : []).concat([[-330, 0.36, 36, -8, 0, 0.3], [-222, 0.66, 82, -14, 0, -0.1], [-72, 0.48, 52, 10, 0, -0.4]])); },
    card: function (w, h) { return group(w, h, [[48, 0.5, 40, -6, 0, 0.35], [140, 0.6, 58, 6, 0, 0.1], [226, 0.36, 32, 2, 0, -0.3], [286, 0.58, 24, 10, 1, 0.2], [372, 0.54, 48, 8, 0, -0.35]]); }
  };

  var beds = [].map.call(document.querySelectorAll('.flowers'), function (box) { return { box: box, kind: box.getAttribute('data-flowers'), w: 0, h: 0, t: still ? 9 : 0, g: 0, plants: [], x: 0, y: 0, on: false }; });
  if (!beds.length) return;
  var mx = 0, my = 0, raf = 0, last = 0;
  function build(b) {
    if (b.kind === 'hero' && !placeHero(b.box)) return;
    b.box.style.clipPath = 'inset(-200px -200px 0)'; var w = b.box.clientWidth, h = b.box.clientHeight; if (!w || !h || (w === b.w && h === b.h)) return; b.w = w; b.h = h;
    b.box.textContent = ''; var svg = el('svg', { viewBox: '0 0 ' + w + ' ' + h, width: w, height: h, 'aria-hidden': 'true' }, b.box);
    b.plants = KINDS[b.kind](w, h, b.box).map(function (o) { return new Plant(svg, o); }); wake();
  }
  // beside the portrait: at its left on the wide layout, on the free paper at its right on smaller screens
  function placeHero(box) {
    var pic = document.querySelector('.ea-portrait'); if (!pic || !pic.offsetWidth) return false;
    var p = pic.getBoundingClientRect(), o = box.parentNode.getBoundingClientRect(), wide = innerWidth >= 1024, w = wide ? clamp(p.width * 0.34, 130, 210) : Math.min(o.right - p.right - (innerWidth < 700 ? 24 : 40), 230);
    if (w < 60) return false;
    var hgt = Math.min(p.height * 0.62, w * 1.58), left = o.right - o.left - w - (innerWidth < 700 ? 20 : 36);
    if (wide) { // the tall one stands clear of the introduction, the small one below it
      var t = document.querySelector('.ea-intro-description').getBoundingClientRect(); w = hgt / 1.58;
      left = Math.max(p.left - o.left - w * 0.3, t.right - o.left + 16 - w * 0.5 + 54 * w / 190);
    }
    box.style.left = Math.round(left) + 'px'; box.style.top = Math.round(p.bottom - o.top - hgt) + 'px'; box.style.width = Math.round(w) + 'px'; box.style.height = Math.round(hgt) + 'px';
    return true;
  }
  function frame(now) {
    raf = 0; var dt = clamp((now - last) / 1000, 0.001, 0.05), k = 1 - Math.exp(-dt * 6), busy = false; last = now;
    beds.forEach(function (b) {
      if (!b.on || !b.plants.length) return; var r = b.box.getBoundingClientRect();
      var gx = still ? 0 : clamp((mx - r.left - r.width / 2) / innerWidth, -1, 1) * (mx ? 0.7 : 0), gy = still ? 0 : clamp((my - r.top - r.height * 0.3) / innerHeight, -1, 1) * (mx ? 0.5 : 0);
      b.x += (gx - b.x) * k; b.y += (gy - b.y) * k; if (Math.abs(gx - b.x) + Math.abs(gy - b.y) > 0.003) busy = true;
      if (b.kind === 'career') {
        var goal = still ? 1 : clamp((innerHeight * 0.92 - r.top) / (innerHeight * 0.72), 0, 1); b.g = still ? 1 : b.g + (goal - b.g) * k; if (Math.abs(goal - b.g) > 0.001) busy = true; else b.g = goal;
      } else if (b.t < 3) { if (!document.querySelector('.ea-splash')) b.t += dt; busy = true; }
      b.plants.forEach(function (p) { p.draw(b.kind === 'career' ? b.g : clamp((b.t - p.o.late) / 1.5, 0, 1), p.o.yaw + b.x, 0.12 + b.y); });
    });
    if (busy) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { beds.forEach(function (b) { if (b.box === e.target) b.on = e.isIntersecting; }); }); wake(); }, { rootMargin: '0px 0px -8% 0px' });
  var sized = new ResizeObserver(function () { requestAnimationFrame(function () { beds.forEach(build); }); });
  beds.forEach(function (b) { build(b); seen.observe(b.box); sized.observe(b.kind === 'career' ? b.box.parentNode : b.box); });
  // the hero is mounted by its own script and the portrait arrives a little later
  var tries = 0, hero = beds.filter(function (b) { return b.kind === 'hero'; })[0];
  if (hero) (function look() { build(hero); if (++tries < 40 && !(hero.w && tries > 12)) setTimeout(look, 250); })();
  addEventListener('resize', function () { beds.forEach(build); wake(); });
  if (!still) { addEventListener('scroll', wake, { passive: true }); addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; mx = e.clientX; my = e.clientY; wake(); }, { passive: true }); }
})();
